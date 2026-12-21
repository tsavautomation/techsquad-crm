import { z } from "zod";

// F28 WhatsApp Monitor (SPEC §9.1 F28-a / F28-b, WA-a): the pure part of the triage. The capture PC forwards each
// WhatsApp notification; messages of one chat gather on a conversation; after a quiet period Claude reads the
// thread and the board shows one card per conversation. This file holds the prompts, the reading of the answer,
// the grouping rules and the colour rule, so tests cover them without a model or a database.

export const CATEGORIES = ["service_call", "follow_up", "quote", "scheduling", "fyi"] as const;
export const PRIORITIES = ["urgent", "normal", "low"] as const;
/**
 * WA-a (Fred 2026-12-21). open = waiting on us; replied = Tech Squad answered, not finished yet; quiet = only
 * greetings / small talk, never on the board; done and dismissed are off the board ("Show finished").
 */
export const STATUSES = ["open", "in_progress", "replied", "done", "dismissed", "quiet"] as const;
/** What the AI says about the conversation as a whole. */
export const STAGES = ["small_talk", "waiting", "replied", "resolved"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Status = (typeof STATUSES)[number];
export type Stage = (typeof STAGES)[number];
/** The cards of the main board, and the ones "Show finished" lists. */
export const BOARD_STATUSES: readonly Status[] = ["open", "in_progress", "replied"];
export const FINISHED_STATUSES: readonly Status[] = ["done", "dismissed", "quiet"];

/** English column titles (the screens translate them). */
export const CATEGORY_LABEL: Record<Category, string> = { service_call: "Service Calls", follow_up: "Follow-ups", quote: "Quotes", scheduling: "Scheduling", fyi: "FYI" };
export const CATEGORY_ICON: Record<Category, string> = { service_call: "🔧", follow_up: "📌", quote: "💰", scheduling: "📅", fyi: "ℹ️" };
export const STATUS_LABEL: Record<Status, string> = { open: "Waiting on us", in_progress: "In progress", replied: "Replied", done: "Done", dismissed: "Dismissed", quiet: "No request" };
export const PRIORITY_LABEL: Record<Priority, string> = { urgent: "Urgent", normal: "Normal", low: "Low" };

/** A new message joins the chat's open card unless the chat has been silent this long (then a new card starts). */
export const CONVERSATION_IDLE_MS = 24 * 60 * 60_000;
/** Claude reads a conversation once no message has arrived for this long. */
export const QUIET_MS = 2 * 60_000;
/** How much of the thread the model sees. */
export const THREAD_LIMIT = 25;

export const TRIAGE_SYSTEM = `You triage WhatsApp and text-message conversations for Tech Squad, a technology/AV service company (Crestron, networking, audio-video, smart home). You see one chat, oldest message first. Lines written by "TECH SQUAD (us)" are Tech Squad's own messages. In a group chat each message starts with the writer's name; a writer who is on the Tech Squad staff list is Tech Squad too. Tech Squad's own replies are often NOT captured at all, so also weigh what the client's words imply. Judge the conversation as a whole, never the last message alone.

Return ONLY a JSON object with: stage ("small_talk"|"waiting"|"replied"|"resolved"), category ("service_call"|"follow_up"|"quote"|"scheduling"|"fyi"), priority ("urgent"|"normal"|"low"), customer, phone (or null), system (or null), summary (one scannable sentence about the whole conversation), details (the concrete problem/request and where it stands, at most 80 words), continues_previous (true when the newest messages are about the same subject as the earlier card described; false when they start a different subject).

stage:
- "small_talk": only greetings, thanks, acknowledgements, emojis or pleasantries so far; nobody asked for anything and there is no information the office needs.
- "waiting": the client asked for or reported something and Tech Squad still owes an answer or an action. A greeting followed by a request is the request. A bare "thanks" or "ok" from the client does not finish a request nobody answered.
- "replied": Tech Squad has answered or is working on it (a TECH SQUAD line, or plain from the client's words, such as "ok, I'll wait for the technician"), but the matter is not finished. A promise ("let me check", "we will send someone") is "replied". When the client then asks again or reports something new, it is "waiting" again.
- "resolved": the matter is finished: Tech Squad says it is fixed, done or sent, the question was answered in full, or the client says it works now or is no longer needed. Thanks, "ok", a thumbs up or a goodbye after that keep it "resolved".

priority: "low" = a request, a question or information, nothing is broken. "normal" = something is broken, offline, frozen or not working. "urgent" = the client says it cannot wait: "ASAP", "emergency", "urgent", an event or people stopped right now. Small talk is fyi/low.

category: fix/repair/"not working"/"frozen"/offline/"service call" => service_call; a price or proposal => quote; a date or visit => scheduling; anything else that needs an answer => follow_up; information with nothing to answer => fyi.

The summary names who asked and what they want, in one sentence, written in the language of the messages: Portuguese messages get a Portuguese summary and details, English stay English, Spanish stay Spanish; never translate. customer is the person or company the conversation is about (the chat name when nothing better). Never put passwords, door or gate codes or Wi-Fi keys in summary or details.`;

/** out = written by Tech Squad (captured from our side); everything else came in. */
export type ThreadMessage = { at: string; sender: string | null; body: string; out?: boolean };
export const US = "TECH SQUAD (us)";
export type Incoming = { chat: string; sender: string | null; body: string };

/** The user turn: the chat, our staff (for group chats), the earlier card when there is one, then the thread. */
export function threadPrompt(chat: string, messages: ThreadMessage[], previous: { summary: string; readThroughIndex: number; status?: Status } | null, staff: string[] = []): string {
  const lines = messages.map((m, i) => `${i + 1}. [${m.at}] ${m.out ? US : (m.sender ?? chat)}: ${m.body.replace(/\s+/g, " ").trim()}`);
  const state = previous?.status ? ` Its state on the board: ${STATUS_LABEL[previous.status]}.` : "";
  const head = previous ? `Earlier card for this chat (messages 1-${previous.readThroughIndex}): ${previous.summary}${state}\nNew messages start at ${previous.readThroughIndex + 1}.` : "No earlier card.";
  const team = staff.length ? `\nTech Squad staff: ${staff.join(", ")}` : "";
  return `Chat: ${chat}${team}\n${head}\nMessages:\n${lines.join("\n")}`;
}

export type Triage = { stage: Stage; category: Category; priority: Priority; customer: string | null; phone: string | null; system: string | null; summary: string; details: string | null; continues_previous: boolean };

/** A text field the model may fill with anything: strings and numbers as they are, objects and lists flattened, blanks as null. */
const text = (max: number) =>
  z.unknown().optional().transform((v) => {
    if (v == null) return null;
    const s = typeof v === "string" || typeof v === "number" ? String(v) : Array.isArray(v) ? v.map((x) => (typeof x === "object" ? JSON.stringify(x) : String(x))).join("; ") : JSON.stringify(v);
    return s.replace(/\s+/g, " ").trim().slice(0, max) || null;
  });

/** Cuts a long text at the last space before `max`, with an ellipsis, so nothing ends mid-word ("and wirin"). */
export function cutAtWord(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return `${sp > max * 0.6 ? cut.slice(0, sp) : cut}…`;
}

const AnswerSchema = z.object({
  // An answer without a readable stage never hides a card: it counts as waiting on us.
  stage: z.enum(STAGES).catch("waiting"),
  category: z.enum(CATEGORIES).catch("fyi"),
  priority: z.enum(PRIORITIES).catch("normal"),
  customer: text(120),
  phone: text(40),
  system: text(80),
  summary: text(300),
  details: text(1200),
  continues_previous: z
    .unknown()
    .optional()
    .transform((v) => (typeof v === "boolean" ? v : typeof v === "string" ? !/^(false|no|0)$/i.test(v.trim()) : true)),
});

/** Reads Claude's answer: a JSON object, with or without a code fence or chatter around it. Null when unreadable. */
export function parseTriage(raw: string, m: Incoming): Triage | null {
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
  const r = AnswerSchema.safeParse(parsed);
  if (!r.success) return null;
  const a = r.data;
  return {
    stage: a.stage,
    category: a.category,
    priority: a.priority,
    customer: a.customer ?? m.chat.slice(0, 120),
    phone: cleanPhone(a.phone),
    system: a.system,
    summary: a.summary ?? fallbackSummary(m.body),
    details: a.details,
    continues_previous: a.continues_previous,
  };
}

/** Keeps a phone the model found only when it looks like one (7 to 15 digits). */
export function cleanPhone(p: string | null): string | null {
  if (!p) return null;
  const digits = p.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 ? p.trim() : null;
}

/** What tel: gets: digits only, with the US country code added to a bare 10-digit number. */
export function telHref(p: string): string {
  const digits = p.replace(/\D/g, "");
  const prefix = p.trim().startsWith("+") ? "+" : digits.length === 10 ? "+1" : "";
  return `tel:${prefix}${digits}`;
}

export const fallbackSummary = (body: string) => body.replace(/\s+/g, " ").trim().slice(0, 80);

/** When the AI is off or failed: the conversation still reaches the board as an FYI with its latest 80 characters. */
export function fallbackTriage(m: Incoming): Triage {
  return { stage: "waiting", category: "fyi", priority: "normal", customer: m.chat.slice(0, 120), phone: null, system: null, summary: fallbackSummary(m.body), details: null, continues_previous: true };
}

/**
 * A message joins a card of its chat while the chat was active within a day. WA-a: a done card too, so a closing
 * "thank you" lands on the finished card instead of making a new one; a dismissed card never.
 */
export function joinsConversation(conv: { status: Status; last_message_at: string }, atMs: number): boolean {
  if (conv.status === "dismissed") return false;
  return atMs - Date.parse(conv.last_message_at) < CONVERSATION_IDLE_MS;
}

/** Which of the chat's cards a new message joins: the most recent one still being worked, else the most recent done one, else none (a new card). */
export function pickConversation<T extends { status: Status; last_message_at: string }>(convs: T[], atMs: number): T | null {
  const live = convs.filter((c) => joinsConversation(c, atMs)).sort((a, b) => b.last_message_at.localeCompare(a.last_message_at));
  return live.find((c) => c.status !== "done") ?? live[0] ?? null;
}

/**
 * WA-a: the AI's judgement in, the card's status out. `stage` null = the AI could not read the conversation.
 * `fresh` = the AI has not judged this card yet (first reading, or the last one failed).
 * - a failure never hides: a hidden or finished card with unread messages comes back as waiting on us;
 * - a card a person reopened (ai_hold) is left alone until a person closes it;
 * - small talk hides only a card that was never a request; a finished card stays finished after "thank you";
 * - a real request reopens a finished card; our answer makes it Replied; a solved matter is Done.
 */
export function nextStatus(card: { status: Status; ai_hold: boolean }, stage: Stage | null, opts: { fresh?: boolean } = {}): Status {
  const s = card.status;
  if (s === "dismissed") return s;
  if (stage === null) return s === "quiet" || s === "done" ? "open" : s;
  if (card.ai_hold) return s;
  if (stage === "small_talk") return s === "open" && opts.fresh ? "quiet" : s;
  if (stage === "waiting") return s === "in_progress" ? s : "open";
  if (stage === "replied") return s === "done" ? s : "replied";
  return "done";
}

/** One AI reading applied to a card (what readConversation writes): the new status and whether the AI moved the card. */
export function applyReading(card: { status: Status; ai_hold: boolean; ai_at: string | null; triage: "ai" | "fallback" }, stage: Stage | null): { status: Status; moved: boolean } {
  const status = nextStatus(card, stage, { fresh: !card.ai_at || card.triage === "fallback" });
  return { status, moved: status !== card.status };
}

/** A person changed the status by hand: bringing a finished or hidden card back puts the AI on hold; closing it lifts the hold. */
export function holdAfterManual(prev: Status, next: Status, hold: boolean): boolean {
  if (FINISHED_STATUSES.includes(next)) return false;
  if (FINISHED_STATUSES.includes(prev)) return true;
  return hold;
}

/** A brand-new card waits this long for its first AI reading before it shows unread (so "Hi" never flashes on the board). */
export const UNREAD_GRACE_MS = 10 * 60_000;

/** On the main board: waiting on us, in progress or replied, and read by the AI at least once (or overdue for it). */
export function onBoard(card: { status: Status; ai_at: string | null; ai_pending: boolean; last_message_at: string }, nowMs: number): boolean {
  if (!BOARD_STATUSES.includes(card.status)) return false;
  return !(card.ai_at === null && card.ai_pending && nowMs - Date.parse(card.last_message_at) < UNREAD_GRACE_MS);
}

/** Ready for Claude: something new since the last reading and no message for QUIET_MS. */
export function readyToRead(conv: { ai_pending: boolean; last_message_at: string }, nowMs: number): boolean {
  return conv.ai_pending && nowMs - Date.parse(conv.last_message_at) >= QUIET_MS;
}

export type Tone = "bad" | "warn" | "ok" | "info" | "muted";

/**
 * WA-a (Fred 2026-12-21): green = a request, yellow = something is not working, red = the client says it cannot
 * wait, blue = we replied, grey = finished or nothing asked. The AI gives the level as the priority
 * (low / normal / urgent).
 */
export function tone(t: { category: Category; priority: Priority; status: Status }): Tone {
  if (FINISHED_STATUSES.includes(t.status)) return "muted";
  if (t.status === "replied") return "info";
  if (t.priority === "urgent") return "bad";
  return t.priority === "normal" ? "warn" : "ok";
}

/** Board order: the cards waiting on us before the replied ones; urgent first, then normal, then low; most recent activity first inside each. */
export function compareCards<T extends { priority: Priority; last_message_at: string; status?: Status }>(a: T, b: T): number {
  const r = Number(a.status === "replied") - Number(b.status === "replied");
  if (r !== 0) return r;
  const p = PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);
  return p !== 0 ? p : b.last_message_at.localeCompare(a.last_message_at);
}

/** What a search of the finished cards may contain: PostgREST's or() splits on commas and brackets, and % and * are wildcards. */
export const cleanSearch = (q: string | undefined) => (q ?? "").replace(/[,()%*\\"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);

/** The thread as plain text for the project timeline event (newest last). */
export function threadText(chat: string, messages: ThreadMessage[], formatAt: (iso: string) => string): string {
  return messages.map((m) => `${formatAt(m.at)} · ${m.sender ?? chat}: ${m.body.trim()}`).join("\n");
}

export type IgnoreRule = { chat: string | null; kind: "contains" | "regex"; pattern: string };

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ‎‏]/g, "").toLowerCase().trim();

/** F28-d: a message makes no card when a rule for its chat (or for every chat) matches its text. */
export function ignoredByRule(chat: string, body: string, rules: IgnoreRule[]): IgnoreRule | null {
  const c = fold(chat);
  const text = fold(body);
  for (const r of rules) {
    if (r.chat && fold(r.chat) !== c) continue;
    if (r.kind === "contains") {
      if (text.includes(fold(r.pattern))) return r;
    } else {
      try {
        // Postgres word boundaries (\m \M, as the seeded rule is written) become JavaScript's \b.
        if (new RegExp(r.pattern.replace(/\\m|\\M/g, "\\b"), "iu").test(text)) return r;
      } catch {
        // a bad pattern ignores nothing
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------- F28-e: is the capture PC alive?

/** No heartbeat for this long = the agent is down (it beats every minute). */
export const AGENT_DOWN_MS = 10 * 60_000;
/** Heartbeat fine but nothing forwarded for this long in business hours = probably not capturing. */
export const AGENT_QUIET_MS = 2 * 60 * 60_000;

/** "legacy": the PC still runs agent v1, which sends no heartbeat; only its messages are known. */
export type AgentState = "ok" | "down" | "quiet" | "unknown" | "legacy";

/** Monday to Saturday, 7 AM to 7 PM Eastern: when silence means something. */
export function businessHoursET(nowMs: number): boolean {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date(nowMs));
  const wd = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24;
  return wd !== "Sun" && hour >= 7 && hour < 19;
}

export function agentState(a: { version?: string | null; last_seen_at: string | null; last_message_at: string | null }, nowMs: number): AgentState {
  if (!a.last_seen_at) return "unknown";
  if (!a.version) return "legacy";
  if (nowMs - Date.parse(a.last_seen_at) > AGENT_DOWN_MS) return "down";
  if (businessHoursET(nowMs) && (!a.last_message_at || nowMs - Date.parse(a.last_message_at) > AGENT_QUIET_MS)) return "quiet";
  return "ok";
}
