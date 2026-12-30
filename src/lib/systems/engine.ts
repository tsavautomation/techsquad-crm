import { z } from "zod";

// SD-a System Credentials and Details (Fred 2026-12-29). The project's System Credentials was one long text; it is
// now rows (project_system_items), one per thing a technician looks up, shown as one card per system. This file is
// the pure part: the systems and their names, what a row holds, reading one "Wifi: Login: x / Password: y" line
// (what the AI review of a Job Report writes), and the conversion of the old text — the prompt, and the checks that
// make sure nothing Claude answers was invented and nothing in the old text is lost.

export const SYSTEM_CATEGORIES = ["control", "network", "cameras", "audio", "video", "lighting", "power", "access", "accounts", "other"] as const;
export type SystemCategory = (typeof SYSTEM_CATEGORIES)[number];

/** Screen names of the systems, in the order the cards are shown (English keys; Portuguese in pt.ts). */
export const SYSTEM_LABEL: Record<SystemCategory, string> = {
  control: "Control system",
  network: "Network and Wi-Fi",
  cameras: "Cameras",
  audio: "Audio",
  video: "Video and TV",
  lighting: "Lighting and shades",
  power: "Power",
  access: "Doorbell and access",
  accounts: "Accounts and apps",
  other: "Other notes",
};

export const SYSTEM_SOURCES = ["manual", "text", "spreadsheet", "ovrc", "report"] as const;
export type SystemSource = (typeof SYSTEM_SOURCES)[number];

/** What a row holds besides its project. Every text is optional except the name. */
export type ItemFields = {
  category: SystemCategory;
  brand: string | null;
  label: string;
  address: string | null;
  port: string | null;
  username: string | null;
  secret: string | null;
  notes: string | null;
};
export type SystemItem = ItemFields & { id: number; project_id: number; source: SystemSource; source_note: string | null; position: number };

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

/** What the Add / Edit form sends. */
export const ItemFieldsSchema = z.object({
  category: z.enum(SYSTEM_CATEGORIES),
  brand: opt(80),
  label: z.string().trim().min(1).max(200),
  address: opt(300),
  port: opt(60),
  username: opt(300),
  secret: opt(500),
  notes: opt(4000),
});

// ---------------------------------------------------------------- which system a word belongs to

const CATEGORY_WORDS: [SystemCategory, RegExp][] = [
  ["power", /\b(watt\s?box|outlets?|ups|pdu|power)\b/i],
  ["cameras", /\b(cameras?|c[aâ]meras?|nvr|dvr|cctv|luma|hikvision|ic\s?realtime|dahua|lorex|unifi protect)\b/i],
  ["control", /\b(crestron|control\s?4|pyng|savant|processor|cp[34]|mc[34]|tsw|tsr|touch\s?panel|xpanel|cip|ip[- ]?id)\b/i],
  ["audio", /\b(sonos|audio|amp(lifier)?s?|speakers?|swamp|sound|heos|receiver|avr|autonomic|mirage)\b/i],
  ["lighting", /\b(lutron|lights?|lighting|shades?|bond|dimmers?|qsx?|radiora|caseta|somfy|screen ?innovations)\b/i],
  ["access", /\b(ring|doorbell|door\s?bird|2n|gate|alarm|lock|lockbox|intercom|garage|keypad code|akuvox)\b/i],
  ["video", /\b(tv|tvs|video|hdmi|apple\s?tv|samsung|sony|lg|nvx|matrix|projector|roku|directv|cable box|kaleidescape)\b/i],
  ["network", /\b(wi-?fi|wifi|router|network|switch|modem|access points?|ap\d*|ssid|araknis|ubiquiti|unifi|eero|ruckus|pakedge|gateway|dns|ddns|vlan|lan|wan|isp|comcast|xfinity|at&t|hotwire|firewall)\b/i],
  ["accounts", /\b(ovrc|accounts?|e-?mails?|gmail|icloud|apple id|app|nest|wyze|google|amazon|alexa|netflix|spotify|login)\b/i],
];

/** The system a name points at ("Sonos" → audio, "Outlet 3" → power); "other" when nothing fits. */
export function categoryOf(text: string): SystemCategory {
  for (const [c, re] of CATEGORY_WORDS) if (re.test(text)) return c;
  return "other";
}

const BRANDS = [
  "Crestron Home", "Crestron", "Control4", "Savant", "Lutron", "Sonos", "Araknis", "Ubiquiti", "UniFi", "Eero", "Ruckus", "Pakedge", "WattBox", "OvrC", "Luma", "Hikvision", "IC Realtime",
  "Ring", "DoorBird", "Nest", "Wyze", "Bond", "Somfy", "Apple TV", "Samsung", "Sony", "LG", "Comcast", "Xfinity", "AT&T", "Hotwire", "Netgear", "TP-Link", "Google", "Amazon", "Autonomic", "2N", "Akuvox",
];
/** A brand named in the text, as we write it ("sonos amp" → Sonos); null when none is. */
export function brandOf(text: string): string | null {
  const low = text.toLowerCase();
  return BRANDS.find((b) => new RegExp(`(^|[^a-z0-9])${b.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(low)) ?? null;
}

// ---------------------------------------------------------------- one "Head: Key: value / Key: value" line

const KEY_FIELD: [keyof Pick<ItemFields, "address" | "port" | "username" | "secret">, RegExp][] = [
  ["secret", /^(password|pass|pw|pwd|senha|pin|code|c[oó]digo|key|passcode|contrase[nñ]a)$/i],
  ["username", /^(login|user|username|user name|usu[aá]rio|usuario|e-?mail|account|conta|id)$/i],
  ["port", /^(port|porta|http port|https port|puerto)$/i],
  ["address", /^(dns|ip|ip address|address|host|hostname|url|link|endere[cç]o|ddns|domain|site)$/i],
];

/**
 * One line the way the AI review writes credentials ("Wifi: Login: Casa 5G / Password: abc", "Crestron Home: Dns:
 * x.mycrestron.com / Port: 50001 / Password: 1234"). Whatever has no place of its own stays in notes, so the whole
 * line is always kept. Null for an empty line.
 */
export function parseCredentialLine(line: string): ItemFields | null {
  const text = line.trim();
  if (!text) return null;
  const item: ItemFields = { category: "other", brand: null, label: "", address: null, port: null, username: null, secret: null, notes: null };
  const head = /^([^:]{1,60}):\s+(.*)$/.exec(text);
  const extra: string[] = [];
  if (head && /:\s/.test(head[2] + " ")) {
    item.label = head[1].trim();
    for (const part of head[2].split(/\s+\/\s+/)) {
      const kv = /^([^:]{1,40}):\s*(.*)$/.exec(part.trim());
      const field = kv && KEY_FIELD.find(([, re]) => re.test(kv[1].trim()))?.[0];
      if (kv && field && kv[2].trim() && !item[field]) item[field] = kv[2].trim();
      else if (part.trim()) extra.push(part.trim());
    }
  } else if (head) {
    // "Password: abc" or "Gate code: 1234": the head is the key itself.
    const field = KEY_FIELD.find(([, re]) => re.test(head[1].trim()))?.[0];
    item.label = head[1].trim();
    if (field) item[field] = head[2].trim();
    else extra.push(head[2].trim());
  } else {
    item.label = "Note";
    extra.push(text);
  }
  if (extra.length) item.notes = extra.join(" / ");
  item.category = categoryOf(item.label) === "other" ? categoryOf(text) : categoryOf(item.label);
  item.brand = brandOf(item.label) ?? brandOf(text);
  return item;
}

// ---------------------------------------------------------------- the old text, line by line

export type SourceLine = { n: number; text: string; source: SystemSource; source_note: string | null; marker: boolean };

const SHEET_MARK = /^--- Spreadsheet "(.+?)" \((?:.*?last saved ([\d/]+))?.*\) ---$/;
const OVRC_MARK = /^OvrC notes \((?:copied ([\d/]+))?.*\):?$/;
const REPORT_MARK = /^From Job Report of (.+?):$/;

/**
 * The non-empty lines of the old System Credentials text, numbered from 1, each with where it came from: a job
 * spreadsheet (DB-a), the OvrC notes (OV-a), the AI review of a Job Report (F17-b), or the text people typed.
 * The lines that only name a source are marked, and are not content.
 */
export function sourceLines(text: string): SourceLine[] {
  const out: SourceLine[] = [];
  let source: SystemSource = "text";
  let note: string | null = null;
  let untilBlank = false;
  let n = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      if (untilBlank) [source, note, untilBlank] = ["text", null, false];
      continue;
    }
    n++;
    const sheet = SHEET_MARK.exec(line);
    const ovrc = OVRC_MARK.exec(line);
    const report = REPORT_MARK.exec(line);
    if (sheet) [source, note, untilBlank] = ["spreadsheet", sheet[2] ? `${sheet[1]}, saved ${sheet[2]}` : sheet[1], false];
    else if (ovrc) [source, note, untilBlank] = ["ovrc", ovrc[1] ? `copied ${ovrc[1]}` : null, false];
    else if (report) [source, note, untilBlank] = ["report", report[1], true];
    out.push({ n, text: line, source, source_note: note, marker: Boolean(sheet || ovrc || report) });
  }
  return out;
}

/** Pieces of at most `max` lines, cut where a new source or a new section starts when one is near. */
export function chunkLines(lines: SourceLine[], max = 140): SourceLine[][] {
  const out: SourceLine[][] = [];
  let cur: SourceLine[] = [];
  const title = (l: SourceLine) => l.marker || (/^[A-Z0-9 &/().-]{3,40}$/.test(l.text) && !l.text.includes(":"));
  for (const l of lines) {
    if (cur.length >= max || (cur.length >= max * 0.7 && title(l))) {
      out.push(cur);
      cur = [];
    }
    cur.push(l);
  }
  if (cur.length) out.push(cur);
  return out;
}

// ---------------------------------------------------------------- the conversion by Claude

export const CONVERT_SYSTEM = `You sort the "System Credentials" notes of one job of Tech Squad, an audio / video, network, shades and home-automation installer in South Florida, into a table. The notes were typed over years by technicians (English, Portuguese, Spanish), copied from job spreadsheets and from OvrC, so the same thing is often written several times in different ways.

You receive {"lines": [{"n": number, "text": string}]}: the numbered lines of the notes. You answer with JSON only (no prose, no code fence):
{"items": [{"category": string, "brand": string | null, "label": string, "address": string | null, "port": string | null, "username": string | null, "secret": string | null, "notes": string | null, "lines": number[]}], "skip": number[]}

One item = one thing a technician looks up on site. Its fields:
- "category", one of:
  "control"   Crestron (Home, Pyng, SIMPL), Control4, Savant: processors, touch panels, remotes, IP-IDs, CIP / SSH ports, IR and COM ports of the processor, the remote-access address of the processor.
  "network"   Wi-Fi names and passwords, router, modem, switches, access points, their IPs and logins, internet provider, switch / LAN port maps, DDNS of the router, VLANs.
  "cameras"   cameras, NVR / DVR, their address, ports, app and logins.
  "audio"     Sonos, amplifiers, receivers, speakers, zones, which amplifier output feeds which room, audio inputs and outputs.
  "video"     TVs, Apple TV, cable boxes, HDMI matrix, NVX, video inputs and outputs.
  "lighting"  Lutron and other lighting, shades, Bond, fans.
  "power"     WattBox / PDU / UPS: its IP and login, and what is plugged into each outlet.
  "access"    doorbells (Ring, DoorBird), gate and door codes, alarm, locks, intercom, building access.
  "accounts"  accounts not tied to one system above: OvrC, e-mail accounts made for the job, Nest, Wyze, app stores, streaming services.
  "other"     anything durable that fits none of these.
- "brand": the maker or product when the notes name it ("Crestron Home", "Sonos", "Araknis", "WattBox", "Ring", "Comcast"), else null.
- "label": a short name for the item in English ("Processor", "Remote access", "Wi-Fi", "Router", "Touch panel Master", "Outlet 3", "LAN port 5", "IR port 2", "Amp 1 output 3", "Account"). Keep room names, device names, outlet and port numbers exactly as written.
- "address": IP address, host name, DNS / DDNS name, URL or Wi-Fi network name (SSID), copied exactly. One address per item.
- "port": the port or ports, copied exactly ("50001", "HTTP 8080 / RTSP 554").
- "username": user name, login, account e-mail, copied exactly.
- "secret": the password, PIN or code, copied exactly, character for character. Never put a password anywhere else.
- "notes": the rest in a few words: what is plugged into the outlet or port, the room, the model, a serial or MAC, a remark. For an outlet or port map the device goes here ("Outlet 3" → notes "Apple TV Living").
- "lines": every line number this item was read from.

Rules:
1. Copy values exactly. Never invent, complete, correct or guess a value; a field the notes do not give is null. Do not translate names, rooms or device labels.
2. The same thing written more than once (same address, same login, same password, same outlet) is ONE item listing all its lines. When two lines disagree (two different passwords for the same thing), keep both as separate items and say "older value?" in the notes of the one that looks older.
3. A login that goes with an address belongs in the same item (address + port + username + secret together), not in separate items.
4. Every line must end up either in the "lines" of an item or in "skip". "skip" is only for: lines that just name where the notes came from; the project / customer name and job address; section titles; labels with no value after them; and lines that say nothing ("N/A", "none", "-").
5. A line you cannot place goes in an item of category "other" with the line's text in "notes" (label "Note"). Do not drop it.
6. Outlets, switch ports, IR / COM ports, amplifier outputs with nothing written after them (empty, "N/A", "-", "spare") are skipped, not listed.`;

/** The user turn of a conversion: the lines of one piece of the text. */
export function convertPrompt(lines: SourceLine[]): string {
  return JSON.stringify({ lines: lines.map((l) => ({ n: l.n, text: l.text })) });
}

const nullable = (max: number) =>
  z
    .union([z.string(), z.number()])
    .nullish()
    .transform((v) => {
      const s = v === null || v === undefined ? "" : String(v).trim();
      return s && !/^(n\/?a|none|null|-+)$/i.test(s) ? s.slice(0, max) : null;
    });

const ConvertedItemSchema = z.object({
  category: z.enum(SYSTEM_CATEGORIES).catch("other"),
  brand: nullable(80),
  label: z.string().trim().max(200).catch(""),
  address: nullable(300),
  port: nullable(60),
  username: nullable(300),
  secret: nullable(500),
  notes: nullable(2000),
  lines: z.array(z.number().int()).default([]),
});
export const ConvertAnswerSchema = z.object({ items: z.array(ConvertedItemSchema).default([]), skip: z.array(z.number().int()).default([]) });
export type ConvertAnswer = z.infer<typeof ConvertAnswerSchema>;

/** Claude's answer as JSON, with or without a code fence; null when it is not the expected shape. */
export function parseConvertAnswer(text: string): ConvertAnswer | null {
  const stripped = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = stripped.indexOf("{");
  const end = stripped.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    const r = ConvertAnswerSchema.safeParse(JSON.parse(stripped.slice(start, end + 1)));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

export type ConvertedItem = ItemFields & { source: SystemSource; source_note: string | null; first_line: number };
export type ConvertStats = { lines: number; placed: number; skipped: number; kept_as_note: number; rejected: number };

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
/** Lines a conversion may leave out: a label with nothing after it, a section title, the job's own name and address. */
const EMPTY_LINE = /^[^:]{1,60}:\s*(n\/?a|none|-+|\|)?\s*$/i;
const HEADER_LINE = /^(project name|customer name|customer|job address|adress|address|project info|contact person|phone)\b[^:]*:/i;
const TITLE_LINE = /^[A-Z0-9 &/().,'-]{2,50}$/;

/**
 * Check a conversion against the text it was made from, and finish it:
 *  - an item whose address, port, login or password is not in the text character for character is thrown out
 *    (nothing invented reaches the table); its lines count as not placed;
 *  - every line not placed and not allowed to be skipped becomes an "Other notes" row with the line as written,
 *    so nothing in the old text is lost;
 *  - each row gets the source of the lines it came from, and exact repeats are dropped.
 */
export function finishConversion(answer: ConvertAnswer, lines: SourceLine[]): { items: ConvertedItem[]; stats: ConvertStats } {
  const byN = new Map(lines.map((l) => [l.n, l]));
  const whole = lines.map((l) => l.text).join("\n");
  const wholeLow = squash(whole);
  const placed = new Set<number>();
  const items: ConvertedItem[] = [];
  let rejected = 0;

  for (const raw of answer.items) {
    const own = [...new Set(raw.lines)].map((n) => byN.get(n)).filter((l): l is SourceLine => Boolean(l && !l.marker));
    if (!own.length) continue;
    const exact = !raw.secret || whole.includes(raw.secret);
    const loose = [raw.address, raw.port, raw.username].every((v) => !v || wholeLow.includes(squash(v)) || v.split(/\s*[/,]\s*/).every((p) => wholeLow.includes(squash(p.replace(/^[a-z ]+\s+/i, "")))));
    const empty = !raw.address && !raw.port && !raw.username && !raw.secret && !raw.notes;
    if (!exact || !loose || empty) {
      if (!empty) rejected++;
      continue;
    }
    for (const l of own) placed.add(l.n);
    const src = majority(own);
    items.push({
      category: raw.category,
      brand: raw.brand,
      label: raw.label || "Note",
      address: raw.address,
      port: raw.port,
      username: raw.username,
      secret: raw.secret,
      notes: raw.notes,
      source: src.source,
      source_note: src.source_note,
      first_line: Math.min(...own.map((l) => l.n)),
    });
  }

  // What is left: allowed to go, or kept as written.
  const placedText = new Set([...placed].map((n) => squash(byN.get(n)!.text)));
  const mayGo = (l: SourceLine) => l.marker || EMPTY_LINE.test(l.text) || HEADER_LINE.test(l.text) || (TITLE_LINE.test(l.text) && !/\d{3,}/.test(l.text)) || placedText.has(squash(l.text));
  let skipped = 0;
  let kept = 0;
  let run: SourceLine[] = [];
  const flush = () => {
    if (!run.length) return;
    items.push({ category: "other", brand: null, label: "Note", address: null, port: null, username: null, secret: null, notes: run.map((l) => l.text).join("\n"), source: run[0].source, source_note: run[0].source_note, first_line: run[0].n });
    kept += run.length;
    run = [];
  };
  for (const l of lines) {
    if (placed.has(l.n)) {
      flush();
      continue;
    }
    if (mayGo(l)) {
      skipped++;
      if (l.marker) flush();
      continue;
    }
    if (run.length && (run[0].source !== l.source || run[0].source_note !== l.source_note || run.length >= 12)) flush();
    run.push(l);
  }
  flush();

  const seen = new Set<string>();
  const unique = items
    .sort((a, b) => a.first_line - b.first_line)
    .filter((i) => {
      const key = [i.category, i.label, i.address, i.port, i.username, i.secret, i.notes].map((v) => squash(v ?? "")).join("|");
      return seen.has(key) ? false : (seen.add(key), true);
    });
  return { items: unique, stats: { lines: lines.filter((l) => !l.marker).length, placed: placed.size, skipped: skipped - lines.filter((l) => l.marker).length, kept_as_note: kept, rejected } };
}

function majority(own: SourceLine[]): { source: SystemSource; source_note: string | null } {
  const count = new Map<string, { n: number; l: SourceLine }>();
  for (const l of own) {
    const k = `${l.source}|${l.source_note ?? ""}`;
    count.set(k, { n: (count.get(k)?.n ?? 0) + 1, l });
  }
  const best = [...count.values()].sort((a, b) => b.n - a.n)[0].l;
  return { source: best.source, source_note: best.source_note };
}

// ---------------------------------------------------------------- for the screen and for the AI note

/** The rows of one system, in the order the cards show them. */
export function groupItems<T extends { category: SystemCategory; position: number; id: number }>(items: T[]): { category: SystemCategory; items: T[] }[] {
  return SYSTEM_CATEGORIES.map((category) => ({ category, items: items.filter((i) => i.category === category).sort((a, b) => a.position - b.position || a.id - b.id) })).filter((g) => g.items.length);
}

/** The brands named on the rows of a card, most used first, at most three. */
export function brandsOf(items: { brand: string | null }[]): string[] {
  const n = new Map<string, number>();
  for (const i of items) if (i.brand) n.set(i.brand, (n.get(i.brand) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([b]) => b);
}

/** The rows as plain lines WITHOUT passwords: what the AI site note may read (network names, IPs, ports, accounts). */
export function itemsWithoutSecrets(items: ItemFields[]): string {
  return items
    .filter((i) => i.category !== "other")
    .map((i) => {
      const where = [i.address, i.port && `port ${i.port}`].filter(Boolean).join(" ");
      return `${SYSTEM_LABEL[i.category]}: ${[i.brand, i.label].filter(Boolean).join(" ")}${where ? ` — ${where}` : ""}${i.username ? ` — login ${i.username}` : ""}${i.notes ? ` — ${i.notes.replace(/\s+/g, " ")}` : ""}`;
    })
    .join("\n");
}

/** The rows as text for a customer or a copy: one line per row, passwords included. */
export function itemLine(i: ItemFields): string {
  return [[i.brand, i.label].filter(Boolean).join(" "), [i.address, i.port && `port ${i.port}`].filter(Boolean).join(" "), i.username && `login ${i.username}`, i.secret && `password ${i.secret}`, i.notes].filter(Boolean).join(" · ");
}
