/**
 * RO-a Report overview: read every Job Report that Claude has not read yet and keep the durable facts on the
 * projects. Project by project, oldest report first, in batches of up to 12 reports per call. Idempotent: each
 * report is claimed in project_report_fact_runs before it is read, so the hourly tick and this script never read
 * the same report twice, and a run that stops can be started again.
 *
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/backfill-report-facts.ts [--project 1050] [--limit 200] [--dry]
 */
import { extractFactsForReports } from "@/lib/ai/facts";
import { adminDb } from "@/lib/supabase/admin";

type Row = { id: number; project_id: number | null; date: string | null; report: string | null; logins_and_passwords: string | null; access_info: string | null; parking: string | null; problems: string | null };

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};

async function main() {
  const db = adminDb();
  const only = arg("--project") ? Number(arg("--project")) : null;
  const limit = Number(arg("--limit") ?? 100000);
  const dry = process.argv.includes("--dry");

  // Everything still to read, by project.
  // PostgREST hands back at most 1000 rows a call, RPCs included: page with range().
  const pending: { id: number; project_id: number }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.rpc("report_facts_pending", { p_limit: 100000 }).range(from, from + 999);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as { id: number; project_id: number }[];
    pending.push(...page);
    if (page.length < 1000) break;
  }
  // Reports whose last reading failed (out of credits, a timeout) are retried now, whatever their age.
  const seen = new Set(pending.map((p) => p.id));
  for (let from = 0; ; from += 1000) {
    const { data: errs } = await db.from("project_report_fact_runs").select("job_report_id, job_reports:job_report_id(project_id, deleted_at)").eq("status", "error").range(from, from + 999);
    const page = (errs ?? []) as unknown as { job_report_id: number; job_reports: { project_id: number | null; deleted_at: string | null } | null }[];
    for (const r of page) if (!seen.has(r.job_report_id) && r.job_reports?.project_id && !r.job_reports.deleted_at) pending.push({ id: r.job_report_id, project_id: r.job_reports.project_id });
    if (page.length < 1000) break;
  }
  if (only) {
    // One project: every report of it not yet read, errors included (the RPC waits a day before retrying those).
    const { data: rs } = await db.from("job_reports").select("id").eq("project_id", only).is("deleted_at", null).not("report", "is", null);
    const ids = ((rs ?? []) as { id: number }[]).map((r) => r.id);
    const { data: runs } = ids.length ? await db.from("project_report_fact_runs").select("job_report_id, status").in("job_report_id", ids) : { data: [] };
    const skip = new Set(((runs ?? []) as { job_report_id: number; status: string }[]).filter((r) => r.status !== "error").map((r) => r.job_report_id));
    pending.length = 0;
    pending.push(...ids.filter((id) => !skip.has(id)).map((id) => ({ id, project_id: only })));
  }
  const groups = Map.groupBy(pending, (p) => p.project_id);
  console.log(`${pending.length} reports to read on ${groups.size} projects${only ? ` (project ${only} only)` : ""}${dry ? " — dry run" : ""}`);
  if (dry) return;

  let done = 0, facts = 0, errors = 0, projects = 0;
  const started = Date.now();
  for (const [projectId, group] of groups) {
    if (done >= limit) break;
    const ids = group.map((g) => g.id);
    // Claim: a run row per report; one that already has a row (the tick got there first) is left out. An earlier
    // error (a missing key, a timeout) is retried now rather than after the tick's one-day wait.
    await db.from("project_report_fact_runs").delete().in("job_report_id", ids).eq("status", "error");
    const { data: claimed } = await db.from("project_report_fact_runs").upsert(ids.map((id) => ({ job_report_id: id, status: "running" })), { onConflict: "job_report_id", ignoreDuplicates: true }).select("job_report_id");
    const mine = ((claimed ?? []) as { job_report_id: number }[]).map((r) => r.job_report_id);
    if (!mine.length) continue;
    const { data: rows } = await db.from("job_reports").select("id, project_id, date, report, logins_and_passwords, access_info, parking, problems").in("id", mine);
    const { data: p } = await db.from("projects").select("title").eq("id", projectId).maybeSingle();
    try {
      const r = await extractFactsForReports(db, projectId, (rows ?? []) as Row[]);
      done += mine.length;
      facts += r.facts;
      projects++;
      console.log(`${String(projectId).padStart(5)} ${((p as { title: string } | null)?.title ?? "").slice(0, 40).padEnd(40)} ${String(mine.length).padStart(3)} reports → ${String(r.facts).padStart(3)} facts${r.replaced ? ` (${r.replaced} replaced)` : ""}  ${(r.ms / 1000).toFixed(0)} s`);
    } catch (e) {
      errors++;
      console.log(`${String(projectId).padStart(5)} ${((p as { title: string } | null)?.title ?? "").slice(0, 40).padEnd(40)} ERROR ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  console.log(`\n${done} reports read on ${projects} projects, ${facts} facts kept, ${errors} errors, ${((Date.now() - started) / 60000).toFixed(1)} min`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
