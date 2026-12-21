import { describe, expect, it } from "vitest";
import { applyReading, cleanSearch, compareCards, CONVERSATION_IDLE_MS, FINISHED_STATUSES, holdAfterManual, nextStatus, onBoard, parseTriage, pickConversation, STATUS_LABEL, threadPrompt, tone, TRIAGE_SYSTEM, UNREAD_GRACE_MS, type Status } from "@/lib/whatsapp/triage-engine";

// WA-a (SPEC §9.1, Fred 2026-12-21): the AI says where a conversation stands and the card follows.
// The AI's answers here are written by hand (no model is called): what is proven is what the board does with them.

type Card = { status: Status; ai_hold: boolean; ai_at: string | null; triage: "ai" | "fallback"; ai_pending: boolean; last_message_at: string; category: "service_call" | "follow_up" | "quote" | "scheduling" | "fyi"; priority: "urgent" | "normal" | "low" };

const T0 = Date.parse("2026-12-21T15:00:00Z");
const at = (min: number) => new Date(T0 + min * 60_000).toISOString();
const m = { chat: "John Smith", sender: "John Smith", body: "" };

/** A new card as fileMessage creates it. */
const newCard = (minute: number): Card => ({ status: "open", ai_hold: false, ai_at: null, triage: "fallback", ai_pending: true, last_message_at: at(minute), category: "fyi", priority: "normal" });
/** A message arrives on the card. */
const message = (c: Card, minute: number): Card => ({ ...c, ai_pending: true, last_message_at: at(minute) });
/** The AI reads the card and answers `raw` (null = the AI failed): the same steps readConversation takes. */
function read(c: Card, raw: string | null, minute: number): Card {
  const t = raw ? parseTriage(raw, m) : null;
  const { status } = applyReading(c, t ? t.stage : null);
  return { ...c, status, category: t?.category ?? "fyi", priority: t?.priority ?? "normal", ai_pending: false, ai_at: at(minute), triage: t ? "ai" : "fallback" };
}
const answer = (stage: string, category = "fyi", priority = "low") => JSON.stringify({ stage, category, priority, customer: "John Smith", summary: "x", continues_previous: true });
const shown = (c: Card, minute: number) => onBoard(c, T0 + minute * 60_000);
const inFinished = (c: Card) => FINISHED_STATUSES.includes(c.status);

describe("Fred's example, line by line", () => {
  it("greeting → nothing; request → green; outage → yellow; our reply → Replied; our fix → done; thank you → still done", () => {
    // client: Hi, how are you  → nothing shows, not even as green
    let c = newCard(0);
    expect(shown(c, 1)).toBe(false); // not while the AI has not read it yet
    c = read(c, answer("small_talk"), 2);
    expect(c.status).toBe("quiet");
    expect(shown(c, 3)).toBe(false);

    // client: I need some help  → green
    c = read(message(c, 5), answer("waiting", "follow_up", "low"), 7);
    expect(c.status).toBe("open");
    expect(shown(c, 8)).toBe(true);
    expect(tone(c)).toBe("ok");

    // client: my system is all offline  → yellow
    c = read(message(c, 9), answer("waiting", "service_call", "normal"), 11);
    expect(c.status).toBe("open");
    expect(tone(c)).toBe("warn");

    // tech squad: Hello, let me see what we can do  → Replied, its own colour
    c = read(message(c, 12), answer("replied", "service_call", "normal"), 14);
    expect(c.status).toBe("replied");
    expect(shown(c, 15)).toBe(true);
    expect(tone(c)).toBe("info");
    expect(STATUS_LABEL[c.status]).toBe("Replied");

    // tech squad: It's fixed, it was just a reboot  → done: off the board, findable under Show finished
    c = read(message(c, 20), answer("resolved", "service_call", "normal"), 22);
    expect(c.status).toBe("done");
    expect(shown(c, 23)).toBe(false);
    expect(inFinished(c)).toBe(true);

    // client: thank you  → ignored: it lands on the finished card and nothing comes back to the board
    const joined = pickConversation([{ id: 1, status: c.status, last_message_at: c.last_message_at }], T0 + 30 * 60_000);
    expect(joined?.id).toBe(1);
    c = read(message(c, 30), answer("resolved", "service_call", "normal"), 32);
    expect(c.status).toBe("done");
    // …also when the AI calls the thank-you small talk
    expect(read(message(c, 40), answer("small_talk"), 42).status).toBe("done");
    expect(shown(c, 43)).toBe(false);
  });

  it("a thank-you a day later makes a card of its own that never shows", () => {
    const done = { id: 1, status: "done" as const, last_message_at: at(0) };
    expect(pickConversation([done], T0 + CONVERSATION_IDLE_MS + 1)).toBeNull();
    const c = read(newCard(0), answer("small_talk"), 2);
    expect(c.status).toBe("quiet");
    expect(shown(c, 60)).toBe(false);
    expect(inFinished(c)).toBe(true);
  });
});

describe("the status the AI's judgement gives a card", () => {
  const card = (status: Status, ai_hold = false) => ({ status, ai_hold });

  it("a real request after done brings the card back; our answer after done does not", () => {
    expect(nextStatus(card("done"), "waiting")).toBe("open");
    expect(nextStatus(card("done"), "replied")).toBe("done");
    expect(nextStatus(card("done"), "resolved")).toBe("done");
    expect(nextStatus(card("replied"), "waiting")).toBe("open");
    expect(nextStatus(card("quiet"), "resolved")).toBe("done");
  });

  it("small talk hides only a card that was never a request", () => {
    expect(nextStatus(card("open"), "small_talk", { fresh: true })).toBe("quiet");
    expect(nextStatus(card("open"), "small_talk")).toBe("open");
    expect(nextStatus(card("in_progress"), "small_talk", { fresh: true })).toBe("in_progress");
    expect(nextStatus(card("replied"), "small_talk")).toBe("replied");
    expect(nextStatus(card("quiet"), "small_talk")).toBe("quiet");
  });

  it("a card a person is working stays In progress while we still owe something, then follows", () => {
    expect(nextStatus(card("in_progress"), "waiting")).toBe("in_progress");
    expect(nextStatus(card("in_progress"), "replied")).toBe("replied");
    expect(nextStatus(card("in_progress"), "resolved")).toBe("done");
  });

  it("a failed reading never hides: a hidden or finished card with unread messages comes back", () => {
    expect(nextStatus(card("quiet"), null)).toBe("open");
    expect(nextStatus(card("done"), null)).toBe("open");
    expect(nextStatus(card("replied"), null)).toBe("replied");
    expect(nextStatus(card("open"), null, { fresh: true })).toBe("open");
    // An answer whose stage cannot be read counts as waiting on us.
    expect(parseTriage('{"stage":"finished","category":"fyi","summary":"x"}', m)?.stage).toBe("waiting");
    expect(parseTriage('{"category":"fyi","summary":"x"}', m)?.stage).toBe("waiting");
    expect(parseTriage(answer("resolved"), m)?.stage).toBe("resolved");
  });

  it("a card a person reopened is left alone until a person closes it; a dismissed card never moves", () => {
    for (const stage of ["small_talk", "waiting", "replied", "resolved"] as const) {
      expect(nextStatus(card("open", true), stage, { fresh: true })).toBe("open");
      expect(nextStatus(card("dismissed"), stage)).toBe("dismissed");
    }
    expect(holdAfterManual("done", "open", false)).toBe(true);
    expect(holdAfterManual("quiet", "in_progress", false)).toBe(true);
    expect(holdAfterManual("dismissed", "replied", false)).toBe(true);
    expect(holdAfterManual("open", "done", true)).toBe(false);
    expect(holdAfterManual("open", "dismissed", true)).toBe(false);
    expect(holdAfterManual("open", "in_progress", false)).toBe(false);
    expect(holdAfterManual("open", "replied", true)).toBe(true);
  });

  it("says whether the AI moved the card, and treats a card whose last reading failed as unread", () => {
    expect(applyReading({ status: "open", ai_hold: false, ai_at: null, triage: "fallback" }, "small_talk")).toEqual({ status: "quiet", moved: true });
    expect(applyReading({ status: "open", ai_hold: false, ai_at: at(0), triage: "fallback" }, "small_talk")).toEqual({ status: "quiet", moved: true });
    expect(applyReading({ status: "open", ai_hold: false, ai_at: at(0), triage: "ai" }, "small_talk")).toEqual({ status: "open", moved: false });
    expect(applyReading({ status: "replied", ai_hold: false, ai_at: at(0), triage: "ai" }, "resolved")).toEqual({ status: "done", moved: true });
  });
});

describe("what the board shows", () => {
  it("a brand-new card waits for its first reading, but never longer than ten minutes", () => {
    const c = newCard(0);
    expect(onBoard(c, T0 + 60_000)).toBe(false);
    expect(onBoard(c, T0 + UNREAD_GRACE_MS)).toBe(true);
    // A card the AI already read keeps showing while new messages wait.
    expect(onBoard({ ...c, ai_at: at(0) }, T0 + 60_000)).toBe(true);
    for (const status of ["done", "dismissed", "quiet"] as const) expect(onBoard({ ...c, status, ai_at: at(0), ai_pending: false }, T0)).toBe(false);
  });

  it("replied cards sit below the ones waiting on us", () => {
    const rows = [
      { id: 1, priority: "urgent" as const, status: "replied" as const, last_message_at: at(9) },
      { id: 2, priority: "low" as const, status: "open" as const, last_message_at: at(1) },
      { id: 3, priority: "normal" as const, status: "in_progress" as const, last_message_at: at(2) },
      { id: 4, priority: "low" as const, status: "replied" as const, last_message_at: at(8) },
    ];
    expect([...rows].sort(compareCards).map((r) => r.id)).toEqual([3, 2, 1, 4]);
  });

  it("a new message joins the card still being worked before a done one, and never a dismissed one", () => {
    const now = T0 + 60 * 60_000;
    const convs = [
      { id: 1, status: "done" as const, last_message_at: at(50) },
      { id: 2, status: "replied" as const, last_message_at: at(10) },
      { id: 3, status: "dismissed" as const, last_message_at: at(55) },
    ];
    expect(pickConversation(convs, now)?.id).toBe(2);
    expect(pickConversation([convs[0], convs[2]], now)?.id).toBe(1);
    expect(pickConversation([convs[2]], now)).toBeNull();
    expect(pickConversation([{ id: 4, status: "quiet" as const, last_message_at: at(0) }], now)?.id).toBe(4);
  });

  it("the search of finished cards drops what would break the query", () => {
    expect(cleanSearch("  Smith, John (Aventura) 100%* ")).toBe("Smith John Aventura 100");
    expect(cleanSearch(undefined)).toBe("");
    expect(cleanSearch("x".repeat(200)).length).toBe(80);
  });
});

describe("what the AI is told", () => {
  it("our own messages are marked, the staff is listed for group chats and the earlier card's state is given", () => {
    const msgs = [
      { at: "12/21/2026 9:00 AM", sender: "John", body: "my system is all offline" },
      { at: "12/21/2026 9:05 AM", sender: "John", body: "It's fixed, it was just a reboot", out: true },
    ];
    const p = threadPrompt("John Smith", msgs, { summary: "John's system is offline.", readThroughIndex: 1, status: "replied" }, ["Saulo Lima", "Fabio Souza"]);
    expect(p).toContain("2. [12/21/2026 9:05 AM] TECH SQUAD (us): It's fixed, it was just a reboot");
    expect(p).toContain("Tech Squad staff: Saulo Lima, Fabio Souza");
    expect(p).toContain("Earlier card for this chat (messages 1-1): John's system is offline. Its state on the board: Replied.");
    expect(threadPrompt("John Smith", msgs, null)).not.toContain("Tech Squad staff");
  });

  it("the instructions define the four stages and the three levels", () => {
    for (const s of ['"small_talk"', '"waiting"', '"replied"', '"resolved"', "TECH SQUAD (us)", "Judge the conversation as a whole", "at most 80 words"]) expect(TRIAGE_SYSTEM).toContain(s);
    expect(TRIAGE_SYSTEM).toContain('"normal" = something is broken, offline, frozen or not working');
    expect(TRIAGE_SYSTEM).toContain('Thanks, "ok", a thumbs up or a goodbye after that keep it "resolved"');
  });
});
