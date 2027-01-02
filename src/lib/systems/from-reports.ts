import { SYSTEM_CATEGORIES, type SystemCategory } from "./engine";

// SD-b System Credentials and Details, "From the Job Reports" (Fred 2027-01-02): the facts Claude kept from the
// job's reports (RO-a, project_report_facts) shown inside the section, sorted into the same systems as the rows
// typed by hand. Nothing is copied: the cards are read from the facts each time, so a newer report that replaces
// a fact changes the card by itself. Pure: which system a fact belongs to, and the grouping.

export type ReportFact = { id: number; job_report_id: number | null; report_date: string | null; category: string; label: string; value: string };

/** Words that place a fact in a system. Wider than the rows' own list: reports talk about rooms and gear, not logins. */
const WORDS: [SystemCategory, RegExp][] = [
  ["cameras", /\b(cameras?|c[aâ]meras?|nvrs?|dvrs?|cctv|luma|hikvision|ic\s?realtime|dahua|lorex|unifi protect)\b/i],
  ["power", /\b(watt\s?box(es)?|outlets?|ups|pdu|surge|breakers?|panels?|feeders?|disconnects?|transformers?|circuits?|fpl|grounding|meter|220v|power (strip|supply|cycle|conditioner|cables?))\b/i],
  ["network", /\b(wi-?fi|wifi|routers?|network|switch(es)?|modems?|access points?|aps?|ssid|araknis|ubiquiti|unifi|udm|eero|ruckus|pakedge|gateway|dns|ddns|dhcp|vlans?|lan|wan|isp|comcast|xfinity|at&t|hotwire|firewall|ethernet|poe|ip address(es)?|ips?|mac address|igmp|mesh(ing)?|roaming|channel)\b/i],
  ["audio", /\b(sonos|audio|amp(lifier)?s?|speakers?|subwoofers?|subs?|swamp|sound\s?bars?|sound|heos|receivers?|avrs?|integra|denon|marantz|autonomic|mirage|nax|dm-nax|zones?|volume|impedance|episode|sonance|origin)\b/i],
  ["video", /\b(tvs?|video|hdmi|apple\s?tvs?|samsung|sony|lg|nvx|matrix|projectors?|roku|directv|cable box(es)?|kaleidescape|displays?|frame tv)\b/i],
  ["lighting", /\b(lutron|lights?|lighting|shades?|blinds?|curtains?|cortinas?|bond|dimmers?|keypads?|qsx?|radiora|caseta|somfy|screen ?innovations|cameo|zum|clx|loads?|scenes?|leds?|landscape)\b/i],
  ["access", /\b(ring|doorbells?|door\s?bird|2n|gates?|alarm|locks?|lockbox|intercom|garage door|akuvox|door station|yale|august)\b/i],
  ["control", /\b(crestron|control\s?4|pyng|savant|processors?|cp[34]n?|mc[34]|rmc[34]|tsw(-\d+)?|tsr(-\d+)?|hr-?\d+|touch\s?panels?|touch\s?screens?|remotes?|xpanel|cip|ip[- ]?id|crestron home|cresnet|modules?|din[- ]rail|program(ming)?|driver)\b/i],
  ["accounts", /\b(ovrc|accounts?|e-?mails?|gmail|icloud|apple id|apps?|nest|wyze|google|amazon|alexa|netflix|spotify|logins?|subscription)\b/i],
];

/** The system whose word comes first in the text ("Guest AP 5 GHz power" is network, not power); null when none. */
function firstSystem(text: string): SystemCategory | null {
  let best: { c: SystemCategory; at: number } | null = null;
  for (const [c, re] of WORDS) {
    const at = text.search(re);
    if (at >= 0 && (!best || at < best.at)) best = { c, at };
  }
  return best?.c ?? null;
}

/** Where a fact is shown. Null = not a system detail (what the client wishes stays in the Report overview). */
export function systemOfFact(f: { category: string; label: string; value: string }): SystemCategory | null {
  if (f.category === "client") return null;
  // "Outlets and ports" holds switch-port maps too: those belong with the network.
  if (f.category === "outlet") return /\b(switch|ports?)\b/i.test(f.label) ? "network" : "power";
  const byName = firstSystem(f.label);
  if (byName) return byName;
  if (f.category === "network") return "network";
  if (f.category === "access") return "access";
  return firstSystem(f.value) ?? (f.category === "credential" ? "accounts" : "other");
}

export type ReportFactGroup = { category: SystemCategory; facts: ReportFact[] };

/** The facts by system, in the cards' order, newest report first inside a card. */
export function groupReportFacts(facts: ReportFact[]): ReportFactGroup[] {
  const by = new Map<SystemCategory, ReportFact[]>();
  for (const f of facts) {
    const c = systemOfFact(f);
    if (!c) continue;
    by.set(c, [...(by.get(c) ?? []), f]);
  }
  const newest = (a: ReportFact, b: ReportFact) => (b.report_date ?? "").localeCompare(a.report_date ?? "") || a.label.localeCompare(b.label);
  return SYSTEM_CATEGORIES.filter((c) => by.has(c)).map((c) => ({ category: c, facts: by.get(c)!.sort(newest) }));
}
