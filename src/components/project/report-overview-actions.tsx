"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { rebuildReportOverviewAction, removeReportFactAction } from "@/lib/ai/actions";
import { useT } from "@/i18n/client";

/** The "Read all the reports again" button under the Report overview (RO-a; people who may edit projects). */
export function ReportOverviewRebuild({ projectId, hasFacts }: { projectId: number; hasFacts: boolean }) {
  const t = useT();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="mt-4 flex flex-col gap-2">
      <button
        type="button"
        disabled={pending}
        className="inline-flex h-10 w-fit items-center gap-1.5 rounded-[10px] border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
        onClick={() =>
          start(async () => {
            if (hasFacts && !window.confirm(t("Read all the reports again? The current list is rebuilt from scratch."))) return;
            const r = await rebuildReportOverviewAction(projectId);
            setMessage(r.ok ? { ok: true, text: "Reading the reports in the background. Refresh the page in a minute or two." } : { ok: false, text: r.message });
          })
        }
      >
        <Sparkles className="size-4" aria-hidden /> {pending ? t("Reading the reports…") : hasFacts ? t("Read all the reports again") : t("Read the reports")}
      </button>
      {message && <p className={`rounded-[10px] px-3 py-2 text-sm ${message.ok ? "bg-ok-bg text-ok-fg" : "bg-bad-bg text-bad-fg"}`}>{t(message.text)}</p>}
    </div>
  );
}

/** The small × after a fact, for a wrong one (RO-a; people who may edit projects). */
export function RemoveFact({ id }: { id: number }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t("Remove")}
      title={t("Remove")}
      className="ml-1 inline-flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 align-middle"
      onClick={() =>
        start(async () => {
          if (!window.confirm(t("Remove this fact?"))) return;
          const r = await removeReportFactAction(id);
          if (r.ok) router.refresh();
          else window.alert(t(r.message));
        })
      }
    >
      <X className="size-3.5" aria-hidden />
    </button>
  );
}
