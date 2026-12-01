import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decrypt, encrypt } from "@/lib/crypto";
import { adminDb, hasAdminKey } from "@/lib/supabase/admin";
import { aiConfigured, claude, describeError } from "./claude";
import { chunkReports, cleanFacts, type ExistingFact, FACTS_MODEL, FACTS_SYSTEM, type FactCategory, factsPrompt, parseFactsAnswer, type ReportInput, reportText } from "./facts-engine";

// RO-a Report overview: the runner. Reads Job Reports with Claude and keeps the durable facts on the project
// (project_report_facts). Three ways in: right after the AI review of a new report (review.ts), the hourly tick
// for anything left (extractPendingFacts), and scripts/backfill-report-facts.ts for the imported reports. Every
// call is logged in automation_runs under automation 900502. Writes use the service role.

export const FACTS_AUTOMATION_ID = 900502;

type Row = { id: number; project_id: number | null; date: string | null; report: string | null; logins_and_passwords: string | null; access_info: string | null; parking: string | null; problems: string | null };
const COLS = "id, project_id, date, report, logins_and_passwords, access_info, parking, problems";

export type FactsResult = { facts: number; replaced: number; ms: number; model: string };

function toInput(r: Row): ReportInput {
  return { id: r.id, date: r.date, text: reportText({ report: r.report, logins: r.logins_and_passwords ? decrypt(r.logins_and_passwords) : null, access_info: r.access_info, parking: r.parking, problems: r.problems }) };
}

async function existingFacts(db: SupabaseClient, projectId: number, exceptReports: number[]): Promise<ExistingFact[]> {
  let q = db.from("project_report_facts").select("id, category, label, value, sensitive, job_report_id").eq("project_id", projectId).is("superseded_at", null).order("id");
  if (exceptReports.length) q = q.not("job_report_id", "in", `(${exceptReports.join(",")})`);
  const { data } = await q;
  return ((data ?? []) as { id: number; category: FactCategory; label: string; value: string; sensitive: boolean }[]).map((f) => ({ id: f.id, category: f.category, label: f.label, value: f.sensitive ? decrypt(f.value) : f.value }));
}

async function setRuns(db: SupabaseClient, ids: number[], patch: { status: "running" | "done" | "error"; facts?: number; error?: string | null; model?: string | null }, perReport?: Map<number, number>) {
  if (!ids.length) return;
  const rows = ids.map((id) => ({ job_report_id: id, status: patch.status, facts: perReport?.get(id) ?? patch.facts ?? 0, error: patch.error ?? null, model: patch.model ?? null, updated_at: new Date().toISOString() }));
  const { error } = await db.from("project_report_fact_runs").upsert(rows);
  if (error) throw new Error(`fact runs: ${error.message}`);
}

/**
 * Read these reports of one project (oldest first) in one or more calls and store the facts. Any facts the same
 * reports produced before are replaced. The caller has claimed the run rows; this sets them done or error.
 */
export async function extractFactsForReports(db: SupabaseClient, projectId: number, rows: Row[]): Promise<FactsResult> {
  const sorted = [...rows].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.id - b.id);
  const inputs = sorted.map(toInput).filter((r) => r.text.trim());
  const total: FactsResult = { facts: 0, replaced: 0, ms: 0, model: FACTS_MODEL };
  const perReport = new Map<number, number>();
  const ids = rows.map((r) => r.id);
  try {
    if (!aiConfigured()) throw new Error("ANTHROPIC_API_KEY is not set");
    // Facts these reports produced earlier go first: the new reading replaces them.
    await db.from("project_report_facts").delete().in("job_report_id", ids);
    for (const batch of chunkReports(inputs)) {
      const existing = await existingFacts(db, projectId, []);
      const started = Date.now();
      const res = await claude().messages.create({ model: FACTS_MODEL, max_tokens: 8000, system: FACTS_SYSTEM, messages: [{ role: "user", content: factsPrompt(batch, existing) }] });
      total.ms += Date.now() - started;
      total.model = res.model;
      const text = res.content.find((b) => b.type === "text")?.text ?? "";
      const answer = parseFactsAnswer(text);
      if (!answer) throw new Error("The answer was not the expected JSON");
      const facts = cleanFacts(answer, batch, existing);
      const dateOf = new Map(batch.map((r) => [r.id, r.date]));
      if (facts.length) {
        const { data: inserted, error } = await db
          .from("project_report_facts")
          .insert(facts.map((f) => ({ project_id: projectId, job_report_id: f.report_id, report_date: dateOf.get(f.report_id) ?? null, category: f.category, label: f.label, value: f.sensitive ? encrypt(f.value) : f.value, sensitive: f.sensitive })))
          .select("id");
        if (error) throw new Error(`facts insert: ${error.message}`);
        const newIds = ((inserted ?? []) as { id: number }[]).map((r) => r.id);
        const now = new Date().toISOString();
        for (const [i, f] of facts.entries()) {
          perReport.set(f.report_id, (perReport.get(f.report_id) ?? 0) + 1);
          if (f.replaces.length) {
            const { count } = await db.from("project_report_facts").update({ superseded_at: now, superseded_by: newIds[i] ?? null, updated_at: now }, { count: "exact" }).in("id", f.replaces).is("superseded_at", null);
            total.replaced += count ?? 0;
          }
        }
      }
      total.facts += facts.length;
      await db.from("automation_runs").insert({
        automation_id: FACTS_AUTOMATION_ID,
        table_name: "projects",
        record_id: projectId,
        event: "report_facts",
        status: "done",
        detail: { reports: batch.map((r) => r.id), facts: facts.length, replaced: facts.reduce((n, f) => n + f.replaces.length, 0), model: res.model, ms: Date.now() - started, tokens: { in: res.usage.input_tokens, out: res.usage.output_tokens } },
      });
    }
    await setRuns(db, ids, { status: "done", model: total.model }, perReport);
    return total;
  } catch (e) {
    const message = describeError(e);
    await setRuns(db, ids, { status: "error", error: message, model: total.model }).catch(() => undefined);
    await db.from("automation_runs").insert({ automation_id: FACTS_AUTOMATION_ID, table_name: "projects", record_id: projectId, event: "report_facts", status: "error", detail: { reports: ids, error: message } });
    throw e instanceof Error ? e : new Error(message);
  }
}

/** Claim reports nobody is reading: the ids whose run row this call created (or re-took after an old error). */
async function claim(db: SupabaseClient, ids: number[]): Promise<number[]> {
  const mine: number[] = [];
  const stale = new Date(Date.now() - 24 * 3600_000).toISOString();
  for (const id of ids) {
    const { data } = await db.from("project_report_fact_runs").select("status, updated_at").eq("job_report_id", id).maybeSingle();
    const have = data as { status: string; updated_at: string } | null;
    if (!have) {
      const { error } = await db.from("project_report_fact_runs").insert({ job_report_id: id, status: "running" });
      if (!error) mine.push(id); // a conflict means someone else just took it
    } else if (have.status === "error" && have.updated_at < stale) {
      const { data: took } = await db.from("project_report_fact_runs").update({ status: "running", updated_at: new Date().toISOString() }).eq("job_report_id", id).eq("updated_at", have.updated_at).select("job_report_id");
      if (took?.length) mine.push(id);
    }
  }
  return mine;
}

export type PendingSummary = { reports: number; facts: number; projects: number; errors: number };

/**
 * The hourly tick (and the backfill script): read the reports nobody has read yet, newest first, project by
 * project, for up to `budgetMs`. Idempotent: a report is claimed before it is read.
 */
export async function extractPendingFacts(budgetMs = 45_000, maxReports = 40): Promise<PendingSummary> {
  const out: PendingSummary = { reports: 0, facts: 0, projects: 0, errors: 0 };
  if (!hasAdminKey() || !aiConfigured()) return out;
  const db = adminDb();
  const started = Date.now();
  const { data, error } = await db.rpc("report_facts_pending", { p_limit: maxReports });
  if (error) throw new Error(`report_facts_pending: ${error.message}`);
  const pending = (data ?? []) as { id: number; project_id: number }[];
  for (const [projectId, group] of Map.groupBy(pending, (p) => p.project_id)) {
    if (Date.now() - started > budgetMs) break;
    const ids = await claim(db, group.map((g) => g.id));
    if (!ids.length) continue;
    const { data: rows } = await db.from("job_reports").select(COLS).in("id", ids);
    try {
      const r = await extractFactsForReports(db, projectId, (rows ?? []) as Row[]);
      out.reports += ids.length;
      out.facts += r.facts;
      out.projects++;
    } catch {
      out.errors++;
    }
  }
  return out;
}

/** After the AI review of a new (or re-edited) report: read it again for facts, replacing what it gave before. */
export async function extractFactsForReport(db: SupabaseClient, reportId: number): Promise<FactsResult | null> {
  const { data } = await db.from("job_reports").select(COLS).eq("id", reportId).is("deleted_at", null).maybeSingle();
  const row = data as Row | null;
  if (!row?.project_id || !row.report?.trim()) return null;
  await setRuns(db, [reportId], { status: "running" });
  return extractFactsForReports(db, row.project_id, [row]);
}

/** Project › Report overview › "Read all the reports again": start from nothing and read every report of the project. */
export async function rebuildProjectFacts(db: SupabaseClient, projectId: number): Promise<PendingSummary> {
  const out: PendingSummary = { reports: 0, facts: 0, projects: 1, errors: 0 };
  const { data } = await db.from("job_reports").select(COLS).eq("project_id", projectId).is("deleted_at", null).order("date").order("id");
  const rows = ((data ?? []) as Row[]).filter((r) => r.report?.trim());
  await db.from("project_report_facts").delete().eq("project_id", projectId);
  if (!rows.length) return out;
  await setRuns(db, rows.map((r) => r.id), { status: "running" });
  const r = await extractFactsForReports(db, projectId, rows);
  out.reports = rows.length;
  out.facts = r.facts;
  return out;
}

/** The facts of a project for the screen, grouped and decrypted, superseded ones last. */
export type FactRow = { id: number; job_report_id: number | null; report_date: string | null; category: FactCategory; label: string; value: string; sensitive: boolean; superseded_at: string | null };

export function decryptFacts(rows: FactRow[]): FactRow[] {
  return rows.map((f) => (f.sensitive ? { ...f, value: safeDecrypt(f.value) } : f));
}

function safeDecrypt(v: string): string {
  try {
    return decrypt(v);
  } catch {
    return "(cannot be read: encryption key changed)";
  }
}
