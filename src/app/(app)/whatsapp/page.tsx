import Link from "next/link";
import { notFound } from "next/navigation";
import { BellOff, CheckCheck, MonitorSmartphone, Search } from "lucide-react";
import { WaBoard } from "@/components/whatsapp/board";
import { PeriodSummary } from "@/components/whatsapp/period-summary";
import { requireUser } from "@/lib/auth/session";
import { recordsDb } from "@/lib/records/data";
import { canSeeWhatsApp, DEFAULT_WINDOW, loadAgents, loadBoard, mutedCount, WINDOWS } from "@/lib/whatsapp/load";
import { agentState, CATEGORIES, CATEGORY_ICON, CATEGORY_LABEL } from "@/lib/whatsapp/triage-engine";
import { formatDateTime, nowMs } from "@/lib/dates";
import { getTable } from "@/registry";
import { tableHref } from "@/registry/routes";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("WhatsApp") };
}

// F28 WhatsApp Monitor (Fred 2026-10-21): at a glance, what came in on WhatsApp Business in the last days.
// The capture PC forwards each notification; messages gather per chat, Claude reads the thread once it goes quiet
// (F28-b), and the team works the cards here; a card tied to a project also lives on that project's timeline.
// Red = urgent, yellow = needs something from us, green = nothing needed (Fred's three colours).
// F28-c: finished cards leave the board (Show finished brings them back); chats can be muted.
// WA-a (Fred 2026-12-21): green = a request, yellow = something is not working, red = cannot wait, blue = we
// replied. Small talk never shows; a conversation the AI judges solved is marked done by itself and is found
// under Show finished, which has a search through every period.

export default async function WhatsAppPage(props: PageProps<"/whatsapp">) {
  const tr = await getT();
  const user = await requireUser();
  if (!canSeeWhatsApp(user)) notFound();
  const { days: dParam, finished: fParam, q: qParam } = (await props.searchParams) as { days?: string; finished?: string; q?: string };
  const days = (WINDOWS as readonly number[]).includes(Number(dParam)) ? Number(dParam) : DEFAULT_WINDOW;
  const finished = fParam === "1";
  const db = await recordsDb();
  const [board, muted, agents] = await Promise.all([loadBoard(db, days, finished, typeof qParam === "string" ? qParam : ""), mutedCount(db), loadAgents(db)]);
  const now = nowMs();
  const windowLabel = (d: number) => (d === 1 ? tr("Today") : tr("{n} days", { n: d }));
  const href = (d: number, f: boolean) => {
    const q = [d !== DEFAULT_WINDOW ? `days=${d}` : "", f ? "finished=1" : ""].filter(Boolean).join("&");
    return q ? `/whatsapp?${q}` : "/whatsapp";
  };
  const visitsNewHref = `${tableHref(getTable("visits"))}/new`;

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[21px] font-semibold tracking-tight md:text-2xl">{tr("WhatsApp")}</h1>
          <p className="text-xs text-muted-foreground">{tr("Messages from the WhatsApp PC, read and sorted by AI. Green: a request. Yellow: something is not working. Red: cannot wait. Blue: we replied.")}</p>
        </div>
        <div className="flex rounded-[10px] border bg-muted p-0.5 text-[13px]" role="tablist" aria-label={tr("Period")}>
          {WINDOWS.map((d) => (
            <Link key={d} href={href(d, finished)} role="tab" aria-selected={d === days} className={cn("rounded-lg px-3 py-2 whitespace-nowrap", d === days ? "bg-card font-semibold shadow-card" : "text-text-2")}>
              {windowLabel(d)}
            </Link>
          ))}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px]">
        <Link href={href(days, !finished)} className={cn("inline-flex h-11 items-center gap-1.5 rounded-lg border px-3 hover:bg-muted md:h-9", finished && "bg-card font-semibold shadow-card")}>
          <CheckCheck className="size-4" aria-hidden /> {finished ? tr("Back to open cards") : tr("Show finished")}
        </Link>
        <Link href="/whatsapp/muted" className="inline-flex h-11 items-center gap-1.5 rounded-lg border px-3 hover:bg-muted md:h-9">
          <BellOff className="size-4" aria-hidden /> {tr("Muted chats ({n})", { n: muted })}
        </Link>
      </div>

      {/* F28-e: is the capture PC alive? */}
      {agents.map((a) => {
        const state = agentState(a, now);
        const bad = state === "down" || state === "quiet";
        return (
          <p key={a.device} className={cn("mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border px-3 py-2 text-[13px]", bad ? "border-warn-fg/30 bg-warn-bg text-warn-fg" : "bg-card text-text-2")}>
            <MonitorSmartphone className="size-4 shrink-0" aria-hidden />
            <span className="font-medium">{tr("WhatsApp PC {device}", { device: a.device })}</span>
            <span>{state === "down" ? tr("stopped: no sign of the agent since {when}", { when: a.last_seen_at ? formatDateTime(a.last_seen_at) : "?" }) : state === "quiet" ? tr("running, but no message forwarded since {when}", { when: a.last_message_at ? formatDateTime(a.last_message_at) : "?" }) : state === "unknown" ? tr("never heard from") : state === "legacy" ? tr("agent v1, no heartbeat yet · last message {when}", { when: a.last_message_at ? formatDateTime(a.last_message_at) : "—" }) : tr("running · last message {when}", { when: a.last_message_at ? formatDateTime(a.last_message_at) : "—" })}</span>
            {a.pending > 0 && <span>· {tr("{n} queued on the PC", { n: a.pending })}</span>}
            {a.version && <span className="text-xs opacity-70">· v{a.version}</span>}
          </p>
        );
      })}
      {finished ? (
        <>
          <p className="mb-3 text-[13px] text-text-2">{tr("Cards that are done (by a person or by the AI), dismissed, or only small talk. Set a status back to Waiting on us to bring one back to the board; the AI then leaves it alone until a person closes it.")}</p>
          <form action="/whatsapp" method="get" className="mb-4 flex max-w-xl gap-2">
            <input type="hidden" name="finished" value="1" />
            {days !== DEFAULT_WINDOW && <input type="hidden" name="days" value={days} />}
            <input type="search" name="q" defaultValue={board.q} placeholder={tr("Search every period: client, chat or summary")} aria-label={tr("Search finished cards")} className="h-11 min-w-0 flex-1 rounded-lg border bg-card px-3 text-[16px] md:h-9 md:text-[13px]" />
            <button type="submit" className="inline-flex h-11 items-center gap-1.5 rounded-lg border bg-card px-3 text-[13px] font-medium hover:bg-muted md:h-9">
              <Search className="size-4" aria-hidden /> {tr("Search")}
            </button>
          </form>
        </>
      ) : (
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-7 md:overflow-visible">
          <div className={cn("flex min-w-[120px] flex-col rounded-2xl border px-4 py-3 shadow-card", board.urgentOpen ? "border-bad-border bg-bad-bg text-bad-fg" : "bg-card")}>
            <span className="text-2xl font-semibold tabular-nums">{board.urgentOpen}</span>
            <span className="text-xs font-medium">{tr("Urgent, still open")}</span>
          </div>
          <div className={cn("flex min-w-[120px] flex-col rounded-2xl border px-4 py-3 shadow-card", board.replied ? "border-info-border bg-info-bg text-info-fg" : "bg-card")}>
            <span className="text-2xl font-semibold tabular-nums">{board.replied}</span>
            <span className="text-xs font-medium">{tr("Replied")}</span>
          </div>
          {CATEGORIES.map((c) => (
            <div key={c} className="flex min-w-[120px] flex-col rounded-2xl border bg-card px-4 py-3 shadow-card">
              <span className="text-2xl font-semibold tabular-nums">{board.counts[c]}</span>
              <span className="text-xs text-text-2">
                <span aria-hidden>{CATEGORY_ICON[c]}</span> {tr(CATEGORY_LABEL[c])}
              </span>
            </div>
          ))}
        </div>
      )}

      {!finished && <PeriodSummary days={days} empty={board.cards.length === 0} />}

      <WaBoard cards={board.cards} people={board.people} visitsNewHref={visitsNewHref} searched={Boolean(board.q)} />
    </div>
  );
}
