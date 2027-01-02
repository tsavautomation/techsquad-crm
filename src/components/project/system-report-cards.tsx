"use client";

import { useState } from "react";
import Link from "next/link";
import { SYSTEM_STYLE } from "@/components/project/system-style";
import { SectionIcon, TONE } from "@/components/ui/section-tone";
import { formatDate } from "@/lib/dates";
import { SYSTEM_LABEL } from "@/lib/systems/engine";
import type { ReportFactGroup } from "@/lib/systems/from-reports";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";

// SD-b "From the Job Reports": the facts kept from the job's reports, as read-only cards in the same colours and
// systems as the rows above them. Each line ends with the date of its report, which opens that report.

const FOLD = 6;

export function SystemReportCards({ groups, reportHref }: { groups: ReportFactGroup[]; reportHref: string }) {
  const t = useT();
  const [open, setOpen] = useState<Set<string>>(new Set());
  const total = groups.reduce((n, g) => n + g.facts.length, 0);
  return (
    <div className="mt-5">
      <h3 className="text-sm font-semibold">{t("From the Job Reports")}</h3>
      <p className="mb-3 text-xs text-muted-foreground">{t("{n} details kept from this job's reports. Tap a date to open its report. A newer report replaces an older line by itself.", { n: total })}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {groups.map((g) => {
          const style = SYSTEM_STYLE[g.category];
          const all = open.has(g.category) || g.facts.length <= FOLD + 2;
          return (
            <div key={g.category} className={cn("overflow-hidden rounded-xl border", TONE[style.tone].border)}>
              <div className={cn("flex min-h-11 items-center gap-2 px-3 py-1.5", TONE[style.tone].head)}>
                <SectionIcon icon={style.icon} tone={style.tone} />
                <h4 className="text-sm font-semibold">{t(SYSTEM_LABEL[g.category])}</h4>
                <span className={cn("ml-auto rounded-full border bg-card px-2 py-0.5 text-[11px] font-semibold", TONE[style.tone].border, TONE[style.tone].text)}>{g.facts.length}</span>
              </div>
              <ul className="divide-y">
                {(all ? g.facts : g.facts.slice(0, FOLD)).map((f) => (
                  <li key={f.id} className="grid grid-cols-[minmax(0,30%)_minmax(0,1fr)_auto] items-start gap-x-3 px-3 py-2 text-sm">
                    <div className="min-w-0 break-words text-muted-foreground">{f.label}</div>
                    <div className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{f.value}</div>
                    {f.job_report_id && f.report_date ? (
                      <Link href={`${reportHref}/${f.job_report_id}`} className="whitespace-nowrap text-xs text-primary hover:underline">
                        {formatDate(f.report_date)}
                      </Link>
                    ) : (
                      <span className="whitespace-nowrap text-xs text-muted-foreground">{f.report_date ? formatDate(f.report_date) : ""}</span>
                    )}
                  </li>
                ))}
                {g.facts.length > FOLD + 2 && (
                  <li>
                    <button
                      type="button"
                      aria-expanded={open.has(g.category)}
                      onClick={() => setOpen((old) => { const next = new Set(old); if (!next.delete(g.category)) next.add(g.category); return next; })}
                      className={cn("flex min-h-11 w-full items-center justify-center px-3 text-xs font-semibold hover:bg-muted", TONE[style.tone].text)}
                    >
                      {open.has(g.category) ? t("Show fewer") : t("Show all {n}", { n: g.facts.length })}
                    </button>
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
