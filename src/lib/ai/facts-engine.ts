import { z } from "zod";

// RO-a Report overview (SPEC §9.1 RO-a): the pure part. Claude reads one or more Job Reports of a project and
// answers with the durable facts a future technician or the office needs — credentials, network details, device
// list, WattBox / switch-port assignments, access, settings, client wishes — never "we did this, pending that".
// No database, no network: tested in tests/report-facts.test.ts.

/** Same model as the review (Fred 2026-10-05, "Sonnet is enough"); this is a reading job with a fixed JSON answer. */
export const FACTS_MODEL = "claude-sonnet-5-5";

export const FACT_CATEGORIES = ["credential", "network", "device", "outlet", "access", "config", "client", "other"] as const;
export type FactCategory = (typeof FACT_CATEGORIES)[number];

/** Screen names of the categories, in the order they are shown (English keys; Portuguese in pt.ts). */
export const CATEGORY_LABEL: Record<FactCategory, string> = {
  credential: "Logins and passwords",
  network: "Network",
  device: "Equipment",
  outlet: "Outlets and ports",
  access: "Access and parking",
  config: "Settings and programming",
  client: "Client wishes",
  other: "Other",
};

/** One report as the prompt sees it. */
export type ReportInput = { id: number; date: string | null; text: string };

/** A fact already on the project, so Claude does not repeat it and can say which one a new value replaces. */
export type ExistingFact = { id: number; category: FactCategory; label: string; value: string };

export const FactSchema = z.object({
  category: z.enum(FACT_CATEGORIES).catch("other"),
  label: z.string().trim().min(1).max(200),
  value: z.string().trim().min(1).max(2000),
  sensitive: z.boolean().default(false),
  report_id: z.number().int().nullable().default(null),
  replaces: z.array(z.number().int()).default([]),
});
export type Fact = z.infer<typeof FactSchema>;

export const FactsAnswerSchema = z.object({ facts: z.array(FactSchema).default([]) });
export type FactsAnswer = z.infer<typeof FactsAnswerSchema>;

export const FACTS_SYSTEM = `You read field-service job reports for Tech Squad, an audio / video, network, shades and home-automation installer in South Florida. The technicians are mostly Brazilian and write in Portuguese, English or Spanish, often dictated on a phone, with spelling slips ("Swetch" = switch, "Wattbox" = WattBox).

Your job: keep the information in the reports that stays useful after the visit is over — what the office or the next technician will need to look up months later. You answer with JSON only (no prose, no code fence):
{"facts": [{"category": string, "label": string, "value": string, "sensitive": boolean, "report_id": number, "replaces": number[]}]}

Keep (one fact per entry):
- "credential": user names, passwords, PINs, Wi-Fi network names with their password, account e-mails, processor or app logins, alarm or lockbox codes. label = what it opens ("Router admin", "Wi-Fi Casa 5G", "Crestron Home admin"), value = the login as written ("admin / 1234"). sensitive = true.
- "network": IP addresses and ranges, VLANs, DNS, router / switch / modem / access point models and where they are, ISP, port numbers, DHCP reservations, hostnames.
- "device": equipment on the site with model, serial, MAC, firmware or location ("Media Room: 75" Sony TV + Apple TV + WattBox"), processors, panels, shade motors, amplifiers, keypads and which rooms they serve.
- "outlet": WattBox / PDU outlet assignments ("WattBox Media Room outlet 3 = Apple TV"), switch-port maps, cable labels and what each is wired to, circuit names, panel positions.
- "access": gate and building procedures, parking, where the key is, building manager or doorman names and phones, elevator rules, hours allowed, where the rack / panels are. A code or a lockbox combination is sensitive = true.
- "config": programming and settings that persist: scenes and schedules created, integrations ("Sonos added to Crestron"), DNS created, dimmer settings, thermostat limits, firmware decisions, naming conventions.
- "client": standing wishes or habits of the client ("likes to dim the lights", "wants a plug-in dimmer for the living-room lamp", "contact is the house manager Maria").
- "other": anything else durable that fits none of the above.

Leave out: what work was done on the day, pending items, who came, hours, payment, materials counts, cables pulled, "tested and working", opinions. Those live in the report itself.

Rules:
- "label" and "value" in English, short and precise. Keep brand names, model numbers, room names, outlet names, cable labels, logins and quantities exactly as written (do not translate a room called "Mídia Room" or an outlet labelled "Sala TV").
- "report_id": the id of the report the fact comes from (from the "reports" list).
- "existing" lists the facts already kept for this project. Do not repeat one that is already there with the same meaning. When a new fact replaces an old one (a changed password, a device swapped, a new IP), put the old fact's id in "replaces".
- "sensitive": true for every password, PIN, code, combination or key location; false otherwise.
- When a report holds nothing durable, answer {"facts": []}.`;

/** The user turn: the reports (oldest first) and the facts the project already has. */
export function factsPrompt(reports: ReportInput[], existing: ExistingFact[]): string {
  return JSON.stringify({
    reports: reports.map((r) => ({ id: r.id, date: r.date, text: r.text })),
    existing: existing.map((f) => ({ id: f.id, category: f.category, label: f.label, value: f.value })),
  });
}

/** Claude's answer as JSON, with or without a code fence; null when it is not the expected shape. */
export function parseFactsAnswer(text: string): FactsAnswer | null {
  const stripped = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = stripped.indexOf("{");
  const end = stripped.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    const r = FactsAnswerSchema.safeParse(JSON.parse(stripped.slice(start, end + 1)));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

const SENSITIVE_WORDS = /\b(password|passwd|senha|contraseña|clave|pin|c[oó]digo|code|combina(?:tion|ção)|chave|key)\b/i;

/** The key two facts are compared by: same category, same label and value apart from case, spaces and punctuation. */
export function factKey(f: { category: string; label: string; value: string }): string {
  const norm = (s: string) => s.toLowerCase().replace(/[\s\p{P}]+/gu, " ").trim();
  return `${f.category}|${norm(f.label)}|${norm(f.value)}`;
}

export type CleanFact = { category: FactCategory; label: string; value: string; sensitive: boolean; report_id: number; replaces: number[] };

/**
 * The answer made safe to store: facts attributed to a report of this batch (a wrong or missing id goes to the last
 * report), credentials and anything that looks like a code marked sensitive, "replaces" limited to the existing ids,
 * duplicates of existing facts and within the answer dropped.
 */
export function cleanFacts(answer: FactsAnswer, reports: ReportInput[], existing: ExistingFact[]): CleanFact[] {
  const ids = new Set(reports.map((r) => r.id));
  const fallback = reports[reports.length - 1]?.id;
  const known = new Set(existing.map(factKey));
  const existingIds = new Set(existing.map((f) => f.id));
  const out: CleanFact[] = [];
  for (const f of answer.facts) {
    const key = factKey(f);
    if (known.has(key)) continue;
    known.add(key);
    const report_id = f.report_id != null && ids.has(f.report_id) ? f.report_id : fallback;
    if (report_id == null) continue;
    out.push({
      category: f.category,
      label: f.label,
      value: f.value,
      sensitive: f.sensitive || f.category === "credential" || SENSITIVE_WORDS.test(f.label),
      report_id,
      replaces: [...new Set(f.replaces.filter((id) => existingIds.has(id)))],
    });
  }
  return out;
}

/** Reports in batches that fit one call: up to `max` reports or about `chars` characters of text. */
export function chunkReports<T extends { text: string }>(reports: T[], max = 12, chars = 24_000): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let size = 0;
  for (const r of reports) {
    if (cur.length && (cur.length >= max || size + r.text.length > chars)) {
      out.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(r);
    size += r.text.length;
  }
  if (cur.length) out.push(cur);
  return out;
}

/** The text of one report as the prompt sees it: the report and the fields that may carry durable details. */
export function reportText(r: { report: string | null; logins?: string | null; access_info?: string | null; parking?: string | null; problems?: string | null }): string {
  return [r.report?.trim(), r.logins?.trim() && `Login and passwords: ${r.logins.trim()}`, r.access_info?.trim() && `Access: ${r.access_info.trim()}`, r.parking?.trim() && `Parking: ${r.parking.trim()}`, r.problems?.trim() && `Problems found: ${r.problems.trim()}`]
    .filter(Boolean)
    .join("\n")
    .slice(0, 12_000);
}
