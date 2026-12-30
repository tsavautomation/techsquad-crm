import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { CollapsedCard } from "@/components/ui/collapsed-card";
import { SectionTitle } from "@/components/ui/section-tone";
import { RemoveFact, ReportOverviewRebuild } from "@/components/project/report-overview-actions";
import type { CurrentUser } from "@/lib/auth/session";
import { aiConfigured } from "@/lib/ai/claude";
import { CATEGORY_LABEL, FACT_CATEGORIES, type FactCategory } from "@/lib/ai/facts-engine";
import { decryptFacts, type FactRow } from "@/lib/ai/facts";
import { formatDate } from "@/lib/dates";
import { recordsDb } from "@/lib/records/data";
import { getTable } from "@/registry";
import { canDo } from "@/registry/permissions";
import { recordHref } from "@/registry/routes";
import { getT } from "@/i18n/server";

// RO-a Report overview (Fred 2026-11-30): the durable facts Claude kept from every Job Report of the project —
// logins, network, equipment, WattBox outlets and ports, access, settings, client wishes — grouped, each with the
// date of the report it came from. Sensitive values are encrypted at rest and shown in clear to whoever can open
// the project (Fred's F17 decision for credentials). Collapsed like Materials so the project page stays short.

export async function ReportOverview({ projectId, user }: { projectId: number; user: CurrentUser }) {
  const tr = await getT();
  const db = await recordsDb();
  const [{ data }, { data: reports }] = await Promise.all([
    db.from("project_report_facts").select("id, job_report_id, report_date, category, label, value, sensitive, superseded_at").eq("project_id", projectId).order("report_date").order("id"),
    db.from("job_reports").select("id").eq("project_id", projectId).is("deleted_at", null).not("report", "is", null),
  ]);
  const facts = decryptFacts((data ?? []) as FactRow[]);
  const reportIds = ((reports ?? []) as { id: number }[]).map((r) => r.id);
  const { count: read } = reportIds.length ? await db.from("project_report_fact_runs").select("job_report_id", { count: "exact", head: true }).in("job_report_id", reportIds).eq("status", "done") : { count: 0 };
  const canEdit = canDo(user.permissions, getTable("projects"), "modify", getTable);
  if (!facts.length && !(canEdit && aiConfigured() && reportIds.length)) return null;

  const current = facts.filter((f) => !f.superseded_at);
  const older = facts.filter((f) => f.superseded_at);
  const jt = getTable("job_reports");
  const sourceOf = new Set(current.map((f) => f.job_report_id));
  const byCategory = Map.groupBy(current, (f) => f.category as FactCategory);

  const line = (f: FactRow, old = false) => (
    <li key={f.id} className={old ? "text-muted-foreground line-through decoration-muted-foreground/60" : ""}>
      <span className="font-medium">{f.label}</span>
      <span className="text-muted-foreground">: </span>
      <span className="break-words whitespace-pre-wrap">{f.value}</span>
      {f.job_report_id && (
        <Link href={recordHref(jt, f.job_report_id)} className="ml-2 text-xs text-primary hover:underline">
          {formatDate(f.report_date)}
        </Link>
      )}
      {canEdit && !old && <RemoveFact id={f.id} />}
    </li>
  );

  return (
    <CollapsedCard id="report-overview" className="mb-3.5" title={<SectionTitle icon={ClipboardList} tone="blue">{tr("Report overview")}</SectionTitle>} meta={tr("{n} facts from {m} of {k} reports", { n: current.length, m: sourceOf.size, k: reportIds.length })}>
      <p className="mb-3 text-xs text-muted-foreground">{tr("Kept by Claude from the Job Reports: logins, network, equipment, WattBox outlets and ports, access, settings and client wishes. Tap a date to open the report. Reports read: {m} of {k}.", { m: read ?? 0, k: reportIds.length })}</p>
      {current.length ? (
        <div className="space-y-4">
          {FACT_CATEGORIES.filter((c) => byCategory.has(c)).map((c) => (
            <div key={c}>
              <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-wide text-text-2">{tr(CATEGORY_LABEL[c])}</h3>
              <ul className="space-y-1.5 text-sm">{byCategory.get(c)!.map((f) => line(f))}</ul>
            </div>
          ))}
          {older.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-xs text-muted-foreground">{tr("{n} older values", { n: older.length })}</summary>
              <ul className="mt-2 space-y-1.5">{older.map((f) => line(f, true))}</ul>
            </details>
          )}
        </div>
      ) : (
        <p className="text-sm text-text-2">{tr("Nothing kept from the reports yet. Claude reads every new Job Report and keeps the durable details here.")}</p>
      )}
      {canEdit && aiConfigured() && reportIds.length > 0 && <ReportOverviewRebuild projectId={projectId} hasFacts={current.length > 0} />}
    </CollapsedCard>
  );
}
