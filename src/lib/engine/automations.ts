import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ensureFieldSettings } from "@/lib/admin/field-settings";
import { todayET } from "@/lib/dates";
import { adminDb, hasAdminKey } from "@/lib/supabase/admin";
import { suggestDoneTasks } from "@/lib/ai/task-done";
import { remindOpenTimesheets } from "@/lib/time-clock/approval-reminder";
import { overtimeHourly, weeklyOvertimeNotice } from "@/lib/time-clock/overtime-flow";
import { markAbsences } from "@/lib/time-clock/time-off-flow";
import { googleHourly } from "@/lib/google/sync";
import { backfillRecordPdfs } from "@/lib/files/record-pdf";
import { extractPendingFacts } from "@/lib/ai/facts";
import { reviewQueuedReports } from "@/lib/ai/review";
import { getTable } from "@/registry";
import { recordHref } from "@/registry/routes";
import type { TableDef } from "@/registry/types";
import { missingLines } from "@/lib/field-day/day";
import { createReturnCard } from "@/lib/field-day/return-card";
import { queueReportReview } from "@/lib/ai/review-queue";
import { lateCheckForReport, runReportDayClose, runReportReminders } from "@/lib/reports/rule-run";
import { deliverQueuedSms } from "@/lib/sms/twilio";
import { addDays } from "@/lib/schedule/dates";
import { createAutoTask } from "./task-action";
import { cleanupOrphanUploads } from "./cleanup";
import { conditionsMatch, eventsForChange, renderTokens, type Conditions } from "./conditions";
import { cardHtml, deliverQueued, queueEmail, type OutboxAttachment } from "./email";
import { cardFields, displayStrings, loadConditionValues, loadEngineRecord, type EngineRecord } from "./record-view";
import { etSlot, runKeys } from "./schedule";

import { closeForgottenDay } from "@/lib/field-day/forgotten";
import { nightlyBackupStep } from "@/lib/backups/run";
import { runHealthChecks } from "@/lib/health/checks";
import { syncMail } from "@/lib/mail/sync";
import { syncProposals } from "@/lib/portalio/sync";
// Automations engine (SPEC §5). Data-driven: every WebAuthor trigger is a row in public.automations.
//
// Event runs: after each request, pending change-history rows (audit_log.automation_status is null)
// are claimed and matched against automations for their table. Rows written by the engine itself
// (actor = null) are skipped, so an automation's own update can't set off another round.
// Scheduled runs ('daily' / 'hourly', M11) check every live record of the table.

export type Action =
  | { type: "update"; set: Record<string, unknown> }
  | { type: "archive" }
  | { type: "checklist"; target?: string; item: string; lines?: boolean }
  | { type: "return_card" }
  | { type: "task"; text: string; due_days: number; assign?: string; labels?: string[] }
  | { type: "email"; from: string; to: string[]; cc?: string[]; bcc?: string[]; subject: string; card?: boolean; link?: boolean; pdf?: boolean; files?: string[] }
  // F17: queue the Job Report for Claude's review (runs after the save, see src/lib/ai/review.ts).
  | { type: "ai_review" }
  // F18: a Job Report filed after its visit's day → Late deficiencies (src/lib/reports/rule-run.ts).
  | { type: "report_rule" };

export type Automation = { id: number; table_name: string; title: string; events: string[]; conditions: Conditions; actions: Action[] };

type AuditRow = { id: number; table_name: string; record_id: number; action: string; changes: Record<string, unknown>; actor: string | null };

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

async function activeAutomations(db: SupabaseClient, table?: string): Promise<Automation[]> {
  let q = db.from("automations").select("id, table_name, title, events, conditions, actions").eq("active", true);
  if (table) q = q.eq("table_name", table);
  const { data, error } = await q.order("id");
  if (error) throw new Error(`Could not load automations: ${error.message}`);
  return (data ?? []) as Automation[];
}

/** Run one automation's actions on one record. Returns what it did (empty = nothing to do). */
async function runActions(db: SupabaseClient, a: Automation, t: TableDef, rec: EngineRecord, actor: string | null, event: string): Promise<string[]> {
  const did: string[] = [];
  let display: Record<string, string> | null = null;
  const show = async () => (display ??= await displayStrings(db, t, rec));

  for (const action of a.actions) {
    switch (action.type) {
      case "update": {
        // Only write fields whose value actually changes, so daily re-checks leave no noise in History.
        const patch = Object.fromEntries(Object.entries(action.set).filter(([k, v]) => (rec.values[k] ?? null) !== v));
        if (!Object.keys(patch).length) break;
        const { error } = await db.from(t.name).update(patch).eq("id", rec.id);
        if (error) throw new Error(`update: ${error.message}`);
        Object.assign(rec.values, patch);
        display = null;
        did.push(`set ${Object.entries(patch).map(([k, v]) => `${k} = ${v ?? "empty"}`).join(", ")}`);
        break;
      }
      case "archive": {
        const { data } = await db.from(t.name).update({ archived_at: new Date().toISOString() }).eq("id", rec.id).is("archived_at", null).select("id");
        if (data?.length) did.push("archived");
        break;
      }
      case "checklist": {
        const text = renderTokens(action.item, (f) => String(rec.values[f] ?? "")).trim();
        // `lines`: one item per line (Job Report › What's missing, F2).
        const items = action.lines ? missingLines(text) : text ? [text] : [];
        if (!items.length) break;
        let table = t.name;
        let id: number | null = rec.id;
        if (action.target) {
          const f = t.fields.find((x) => x.name === action.target);
          table = f?.lookup?.table ?? "";
          id = (rec.values[action.target] as number | null) ?? null;
        }
        if (!table || !id) break;
        const source = `${t.name}:${rec.id}`;
        for (const item of items) {
          // Once per source and item: a re-run never duplicates the checklist entry.
          const { data: existing } = await db.from("record_checklist_items").select("id").eq("table_name", table).eq("record_id", id).eq("source", source).eq("item", item).limit(1);
          if (existing?.length) continue;
          const { error } = await db.from("record_checklist_items").insert({ table_name: table, record_id: id, item, source, created_by: null });
          if (error) throw new Error(`checklist: ${error.message}`);
          did.push(`checklist item on ${table} #${id}`);
        }
        break;
      }
      case "return_card": {
        const r = await createReturnCard(db, t, rec);
        if (r) did.push(r);
        break;
      }
      case "task": {
        const d = await show();
        const r = await createAutoTask(db, a.id, action, t, rec, (f) => d[f] ?? String(rec.values[f] ?? ""), actor);
        if (r) did.push(r);
        break;
      }
      case "email": {
        const d = await show();
        const token = (f: string) => d[f] ?? String(rec.values[f] ?? "");
        const addresses = (list?: string[]) => [...new Set((list ?? []).map((x) => renderTokens(x, token).trim().toLowerCase()).filter((x) => EMAIL_RE.test(x)))];
        const to = addresses(action.to);
        const bcc = addresses(action.bcc);
        if (!to.length && !bcc.length) {
          did.push("email skipped: no valid recipient");
          break;
        }
        const title = rec.title ?? `${t.itemLabel} #${rec.id}`;
        const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
        const html = cardHtml({
          title,
          tableLabel: t.label,
          fields: action.card ? cardFields(t, rec, d) : [],
          link: action.link && site ? `${site}${recordHref(t, rec.id)}` : undefined,
        });
        const attachments: OutboxAttachment[] = [];
        if (action.pdf) attachments.push({ kind: "record_pdf" });
        for (const f of action.files ?? []) for (const file of rec.files[f] ?? []) attachments.push({ kind: "file", path: file.path, name: file.name, size: file.size });
        await queueEmail(db, {
          automationId: a.id,
          table: t.name,
          recordId: rec.id,
          from: action.from,
          to: to.length ? to : bcc.slice(0, 1),
          bcc: to.length ? bcc : bcc.slice(1),
          subject: renderTokens(action.subject, token).replace(/\s+/g, " ").trim() || title,
          html,
          attachments,
        });
        // Sent by deliverQueued() right after (see runAutomationsSafely), so a save isn't held up by PDFs.
        const redirected = process.env.EMAIL_TEST_MODE !== "false" ? ` (test mode: goes to ${process.env.EMAIL_TEST_RECIPIENT || "fred@tsav.net"})` : "";
        did.push(`email to ${to.join(", ")}${redirected}`);
        break;
      }
      case "ai_review": {
        if (t.name !== "job_reports") break;
        const r = await queueReportReview(db, rec.id, event);
        if (r) did.push(r);
        break;
      }
      case "report_rule": {
        if (t.name !== "job_reports") break;
        did.push(...(await lateCheckForReport(db, rec.id)));
        break;
      }
    }
  }
  return did;
}

async function logRun(db: SupabaseClient, a: Automation, recordId: number, event: string, status: "done" | "error", detail: Record<string, unknown>) {
  await db.from("automation_runs").insert({ automation_id: a.id, table_name: a.table_name, record_id: recordId, event, status, detail });
}

/** Check one automation against one record and run it if the conditions hold. */
async function apply(db: SupabaseClient, a: Automation, t: TableDef, rec: EngineRecord, event: string, today: string = todayET(), actor: string | null = null) {
  if (!conditionsMatch(a.conditions, rec.values, today)) return;
  try {
    const did = await runActions(db, a, t, rec, actor, event);
    if (did.length) await logRun(db, a, rec.id, event, "done", { actions: did });
  } catch (e) {
    await logRun(db, a, rec.id, event, "error", { error: e instanceof Error ? e.message : String(e) });
  }
}

/**
 * Run the event automations for one record as if `changed` had just been edited by `actor`.
 * For writes the engine itself makes (the AI review, F17): the audit trigger records them without
 * an actor, so processPendingEvents() leaves them alone, and the follow-ups (missing items to the
 * project checklist, the return card) would otherwise never run. Returns what was done.
 */
export async function runAutomationsForRecord(db: SupabaseClient, table: string, id: number, changed: string[], actor: string | null): Promise<string[]> {
  const events = eventsForChange("update", Object.fromEntries(changed.map((c) => [c, true])));
  const autos = (await activeAutomations(db, table)).filter((a) => !a.actions.some((x) => x.type === "ai_review") && a.events.some((e) => events.includes(e)));
  if (!autos.length) return [];
  const t = getTable(table);
  const rec = await loadEngineRecord(db, t, id);
  if (!rec || rec.deleted) return [];
  const did: string[] = [];
  for (const a of autos) {
    if (!conditionsMatch(a.conditions, rec.values, todayET())) continue;
    try {
      const r = await runActions(db, a, t, rec, actor, a.events.find((e) => events.includes(e))!);
      if (r.length) await logRun(db, a, rec.id, "ai_review", "done", { actions: r });
      did.push(...r);
    } catch (e) {
      await logRun(db, a, rec.id, "ai_review", "error", { error: e instanceof Error ? e.message : String(e) });
    }
  }
  return did;
}

/**
 * Process new change-history rows. Rows are claimed first (marked 'done'), so two
 * overlapping calls never run the same automation twice.
 */
export async function processPendingEvents(limit = 50): Promise<{ processed: number }> {
  if (!hasAdminKey()) return { processed: 0 };
  await ensureFieldSettings();
  const db = adminDb();
  const { data: pending } = await db.from("audit_log").select("id").is("automation_status", null).order("id").limit(limit);
  const ids = ((pending ?? []) as { id: number }[]).map((r) => r.id);
  if (!ids.length) return { processed: 0 };

  const { data: claimed } = await db
    .from("audit_log")
    .update({ automation_status: "done" })
    .in("id", ids)
    .is("automation_status", null)
    .select("id, table_name, record_id, action, changes, actor");
  const rows = ((claimed ?? []) as AuditRow[]).sort((x, y) => x.id - y.id);

  const byTable = new Map<string, Automation[]>();
  const ran = new Set<string>(); // one run per automation and record per batch
  for (const row of rows) {
    if (!row.actor) continue; // engine / workflow writes
    const events = eventsForChange(row.action, row.changes ?? {});
    if (!events.length) continue;
    if (!byTable.has(row.table_name)) byTable.set(row.table_name, await activeAutomations(db, row.table_name));
    const matching = byTable.get(row.table_name)!.filter((a) => a.events.some((e) => events.includes(e)));
    if (!matching.length) continue;

    let t: TableDef;
    try {
      t = getTable(row.table_name);
    } catch {
      continue;
    }
    const rec = await loadEngineRecord(db, t, row.record_id);
    if (!rec || rec.deleted) continue;
    for (const a of matching) {
      const key = `${a.id}:${rec.id}`;
      if (ran.has(key)) continue;
      ran.add(key);
      await apply(db, a, t, rec, a.events.find((e) => events.includes(e))!, todayET(), row.actor);
    }
  }
  if (ids.length === limit) return { processed: rows.length + (await processPendingEvents(limit)).processed };
  return { processed: rows.length };
}

/**
 * Scheduled check ('daily' / 'hourly'): every live, unarchived record of each table with such an
 * automation (SPEC §9.1 M11-a). Conditions are tested on values loaded in bulk; only matching
 * records are reloaded in full and run. Re-running is harmless: updates only write real changes.
 */
export async function runScheduled(kind: "daily" | "hourly", today: string = todayET()): Promise<{ checked: number; matched: number }> {
  await ensureFieldSettings();
  const db = adminDb();
  const autos = (await activeAutomations(db)).filter((a) => a.events.includes(kind));
  let checked = 0;
  let matched = 0;
  for (const table of new Set(autos.map((a) => a.table_name))) {
    const t = getTable(table);
    const tableAutos = autos.filter((x) => x.table_name === table);
    for (const { id, values } of await loadConditionValues(db, t)) {
      checked++;
      const due = tableAutos.filter((a) => conditionsMatch(a.conditions, values, today));
      if (!due.length) continue;
      const rec = await loadEngineRecord(db, t, id);
      if (!rec || rec.deleted) continue;
      for (const a of due) {
        matched++;
        await apply(db, a, t, rec, kind, today);
      }
    }
  }
  return { checked, matched };
}

/** Claim a scheduled slot (e.g. "daily:2026-09-25"). False when another call already ran it. */
export async function claimRun(db: SupabaseClient, key: string): Promise<boolean> {
  const { error } = await db.from("scheduled_runs").insert({ key, kind: key.split(":")[0] });
  if (!error) return true;
  if (error.code === "23505") return false; // already claimed
  throw new Error(`Could not claim ${key}: ${error.message}`);
}

async function finishRun(db: SupabaseClient, key: string, result: Record<string, unknown>) {
  await db.from("scheduled_runs").update({ finished_at: new Date().toISOString(), result }).eq("key", key);
}

/**
 * The timer's entry point: run the hourly and daily checks if their current Eastern-time slot
 * hasn't run yet, catch up on change history, retry queued email and (daily) tidy storage.
 */
export async function tick(now: Date = new Date()): Promise<Record<string, unknown>> {
  const db = adminDb();
  const keys = runKeys(now);
  const today = etSlot(now).date;
  const out: Record<string, unknown> = { events: await processPendingEvents() };

  if (await claimRun(db, keys.daily)) {
    try {
      const daily: Record<string, unknown> = { ...(await runScheduled("daily", today)), cleanup: await cleanupOrphanUploads(db) };
      // TS-c: Monday, the approvers hear about the ended pay periods still waiting for their approval (J-t's overtime tasks are retired).
      if (new Date(`${today}T12:00:00Z`).getUTCDay() === 1) {
        daily.timesheets = await remindOpenTimesheets(db, today).catch((e) => ({ error: e instanceof Error ? e.message : String(e) }));
      }
      // J-z: open tasks whose project got a report in the last two days: does the report say it was done?
      daily.taskDone = await suggestDoneTasks(db).catch((e) => ({ error: e instanceof Error ? e.message : String(e) }));
      // HC-a: the nightly diagnostic of every integration (its report feeds the Home page warning).
      daily.health = await runHealthChecks("tick", now)
        .then((r) => ({ failed: r.checks.filter((c) => !c.ok && !c.skipped).map((c) => c.key) }))
        .catch((e) => ({ error: e instanceof Error ? e.message : String(e) }));
      await finishRun(db, keys.daily, daily);
      out.daily = daily;
    } catch (e) {
      await finishRun(db, keys.daily, { error: e instanceof Error ? e.message : String(e) });
      throw e;
    }
  }
  if (await claimRun(db, keys.hourly)) {
    try {
      const hourly = await runScheduled("hourly", today);
      await finishRun(db, keys.hourly, hourly);
      out.hourly = hourly;
    } catch (e) {
      await finishRun(db, keys.hourly, { error: e instanceof Error ? e.message : String(e) });
      throw e;
    }
  }
  await deliverQueued(db);
  // F15: finish a Google Calendar import under way, otherwise sync both ways (never throws).
  if (await claimRun(db, keys.hourly.replace("hourly:", "google:"))) {
    const g = await googleHourly();
    await finishRun(db, keys.hourly.replace("hourly:", "google:"), g);
    out.google = g;
  }
  // F26-2: the CRM mailbox, in case the five-minute job is not running (never throws).
  try {
    out.mail = await syncMail();
  } catch (e) {
    out.mail = { error: e instanceof Error ? e.message : String(e) };
  }
  // PI-b: Portal.io proposals changed since the last sync, once an hour (the webhook covers the minutes between).
  // Never breaks the tick: the steps after it (PDFs, reminders, the nightly backup) must still run.
  try {
    if (await claimRun(db, keys.hourly.replace("hourly:", "portalio:"))) {
      const r = await syncProposals({ budgetMs: 120_000 });
      await finishRun(db, keys.hourly.replace("hourly:", "portalio:"), r as unknown as Record<string, unknown>);
      out.portalio = r;
    }
  } catch (e) {
    out.portalio = { error: e instanceof Error ? e.message : String(e) };
  }
  // SPEC §9.1 OD-c: PDF copies for records that still lack one (two minutes per tick; never breaks the tick).
  try {
    out.pdfs = await backfillRecordPdfs(120_000);
  } catch (e) {
    out.pdfs = { error: e instanceof Error ? e.message : String(e) };
  }
  // F17: Job Reports still waiting for their AI review (the after-save run may have been cut short).
  try {
    out.ai = await reviewQueuedReports(60_000);
  } catch (e) {
    out.ai = { error: e instanceof Error ? e.message : String(e) };
  }
  // RO-a: Job Reports Claude has not yet read for the project's Report overview (new ones, or leftovers).
  try {
    out.facts = await extractPendingFacts(45_000);
  } catch (e) {
    out.facts = { error: e instanceof Error ? e.message : String(e) };
  }
  // F18 Visit = Report rule: 9 PM reminders (first tick at or after 21:00 Eastern) and the midnight close of the day before.
  try {
    const slot = etSlot(now);
    if (Number(slot.hour) >= 21 && (await claimRun(db, `reports_sms:${slot.date}`))) {
      out.reports_sms = await runReportReminders(slot.date);
      await finishRun(db, `reports_sms:${slot.date}`, out.reports_sms as Record<string, unknown>);
    }
    const yesterday = addDays(slot.date, -1);
    if (await claimRun(db, `reports_close:${yesterday}`)) {
      out.reports_close = await runReportDayClose(yesterday);
      await finishRun(db, `reports_close:${yesterday}`, out.reports_close as Record<string, unknown>);
    }
    // F20: whoever is still on site or clocked in is checked out at the cut-off, and warned the next morning.
    if (await claimRun(db, `forgotten:${yesterday}`)) {
      out.forgotten = await closeForgottenDay(yesterday);
      await finishRun(db, `forgotten:${yesterday}`, out.forgotten as Record<string, unknown>);
    }
    await deliverQueuedSms(db);
  } catch (e) {
    out.reports = { error: e instanceof Error ? e.message : String(e) };
  }
  // OT-b / TO-a: the overtime days follow the clock entries every hour (nothing is refused by itself, OT-c);
  // Thursday from 8 AM the approver gets the week's single notice, Friday from 8 AM the backups hear about what is
  // still undecided; and yesterday's weekday absences without a request are written once.
  try {
    const slot = etSlot(now);
    if (await claimRun(db, keys.hourly.replace("hourly:", "overtime:"))) {
      out.overtime = await overtimeHourly(now.getTime());
      await finishRun(db, keys.hourly.replace("hourly:", "overtime:"), out.overtime as Record<string, unknown>);
    }
    const weekday = new Date(`${slot.date}T12:00:00Z`).getUTCDay();
    if (weekday === 4 && Number(slot.hour) >= 8 && (await claimRun(db, `overtime_weekly:${slot.date}`))) {
      out.overtime_weekly = await weeklyOvertimeNotice(slot.date);
      await finishRun(db, `overtime_weekly:${slot.date}`, out.overtime_weekly as Record<string, unknown>);
    }
    if (weekday === 5 && Number(slot.hour) >= 8 && (await claimRun(db, `overtime_backup:${slot.date}`))) {
      out.overtime_backup = await weeklyOvertimeNotice(slot.date, true);
      await finishRun(db, `overtime_backup:${slot.date}`, out.overtime_backup as Record<string, unknown>);
    }
    const dayBefore = addDays(slot.date, -1);
    if (Number(slot.hour) >= 1 && (await claimRun(db, `absences:${dayBefore}`))) {
      out.absences = await markAbsences(dayBefore);
      await finishRun(db, `absences:${dayBefore}`, out.absences as Record<string, unknown>);
    }
  } catch (e) {
    out.overtime = { error: e instanceof Error ? e.message : String(e) };
  }
  // BK-a: tonight's copy of every table to OneDrive (from the configured hour; continues next tick if cut short).
  try {
    out.backup = await nightlyBackupStep(now, 120_000);
  } catch (e) {
    out.backup = { error: e instanceof Error ? e.message : String(e) };
  }
  return out;
}

/** Called from server actions via next/server after(): never lets an automation problem break a save. */
export async function runAutomationsSafely() {
  try {
    await processPendingEvents();
  } catch (e) {
    console.error("automations:", e);
  }
  await sendQueuedSafely();
}

/** Send emails the automations queued. Called after the response, so PDFs never slow a save. */
export async function sendQueuedSafely() {
  try {
    if (hasAdminKey()) await deliverQueued(adminDb());
  } catch (e) {
    console.error("email delivery:", e);
  }
}

/** For saves: run automations now (status fields are right when the page reloads); emails go after the response. */
export async function runAutomationsNow() {
  try {
    await processPendingEvents();
  } catch (e) {
    console.error("automations:", e);
  }
}
