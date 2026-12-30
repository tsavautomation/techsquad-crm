import { KeyRound } from "lucide-react";
import { SystemDetailsCards } from "@/components/project/system-details-cards";
import { SectionTitle } from "@/components/ui/section-tone";
import { textareaValue } from "@/components/records/text-lines";
import type { CurrentUser } from "@/lib/auth/session";
import { recordsDb } from "@/lib/records/data";
import { loadSystemItems } from "@/lib/systems/data";
import { getTable } from "@/registry";
import { canDo } from "@/registry/permissions";
import { getT } from "@/i18n/server";

// SD-a System Credentials and Details (Fred 2026-12-29), on the project page where the System Credentials text
// was: one coloured card per system (Crestron, network, cameras, audio…), one row per item, with Copy buttons.
// `legacyText` is the old text (already decrypted by the page): shown as it was until the project has rows, and
// kept under "Original text" afterwards, so nothing that was typed there is out of reach.

export async function SystemDetails({ projectId, user, legacyText }: { projectId: number; user: CurrentUser; legacyText: string | null }) {
  const tr = await getT();
  const items = (await loadSystemItems(await recordsDb(), projectId)) ?? [];
  const canEdit = canDo(user.permissions, getTable("projects"), "modify", getTable);
  const old = legacyText?.trim() || null;
  if (!items.length && !old && !canEdit) return null;
  return (
    <section id="system-details" className="mt-4 scroll-mt-20 rounded-2xl border bg-card px-[18px] py-4 shadow-card">
      <SectionTitle icon={KeyRound} tone="blue" className="mb-1">
        {tr("System Credentials and Details")}
      </SectionTitle>
      <p className="mb-3 text-xs text-muted-foreground">{tr("IPs, ports, logins, passwords, outlets and landings of this job, by system.")}</p>
      <SystemDetailsCards projectId={projectId} items={items} canEdit={canEdit} />
      {old &&
        (items.length ? (
          <details className="mt-4 text-sm">
            <summary className="flex min-h-9 cursor-pointer items-center text-xs text-muted-foreground">{tr("Original text (before the cards)")}</summary>
            <div className="mt-2 rounded-xl bg-muted/40 p-3 break-words">{textareaValue(old)}</div>
          </details>
        ) : (
          <div className="mt-4 text-sm break-words">
            <p className="mb-2 text-xs text-muted-foreground">{tr("Not sorted into cards yet:")}</p>
            {textareaValue(old)}
          </div>
        ))}
    </section>
  );
}
