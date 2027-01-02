import { brandOf, categoryOf, type ItemFields, type SystemCategory } from "./engine";

// OV-c (Fred 2027-01-02): what OvrC knows about a site, as rows of System Credentials and Details. Pure: the
// reading happens in the browser (OvrC has no public API) and the writing in scripts/ovrc-import.ts. Rows are
// only ever added, so everything here is about what NOT to add: a device the job already lists (same IP or same
// MAC), an outlet or port already listed under that name, and the ones that still carry a factory name.

export type OvrcNamed = { n: number; name: string; connected?: string | null };
export type OvrcDevice = {
  name: string;
  manufacturer?: string | null;
  model?: string | null;
  ip?: string | null;
  mac?: string | null;
  firmware?: string | null;
  service_tag?: string | null;
  status?: "online" | "offline" | null;
  room?: string | null;
  /** What it hangs off, when OvrC shows it ("Switch Rack port 7"). */
  parent?: string | null;
  outlets?: OvrcNamed[];
  ports?: OvrcNamed[];
};
export type OvrcWifi = { ssid: string; notes?: string | null };
/** One job's read of OvrC, as kept in a file outside the repo. */
export type OvrcFile = { project_id: number; customer: string; location: string; read_at: string; devices: OvrcDevice[]; wifi?: OvrcWifi[] };

/** Names a WattBox or a switch gives by itself: "Outlet 3", "Port 7", "Controlled 1", "LAN 4", "GE 12", "3". */
export function isFactoryName(name: string): boolean {
  const s = name.trim();
  return !s || /^((outlet|controlled|port|lan|ge|gi|eth(ernet)?|sfp\+?|poe|uplink)[\s#/-]*)?\d+(\/\d+)*$/i.test(s) || /^(n\/?a|none|-+|spare|empty|unused)$/i.test(s);
}

const macKey = (s: string) => s.toLowerCase().replace(/[^0-9a-f]/g, "");
const MAC_RE = /\b(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b/gi;
const IP_RE = /\b\d{1,3}(?:\.\d{1,3}){3}\b/g;
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** The system a device belongs to, from its maker, model and name; a WattBox is always power. */
export function deviceCategory(d: OvrcDevice): SystemCategory {
  const text = [d.manufacturer, d.model, d.name].filter(Boolean).join(" ");
  if (/watt\s?box|\bWB-/i.test(text)) return "power";
  const c = categoryOf(text);
  return c === "accounts" ? "other" : c;
}

export type OvrcPlan = {
  rows: ItemFields[];
  counts: { outlets: number; ports: number; addDevices: number; addOutlets: number; addPorts: number; addWifi: number; haveDevices: number; haveNamed: number; factory: number };
};

/**
 * The rows to add for one job: one per device not yet on the job, one per named outlet and named switch port,
 * one per Wi-Fi network. `existing` are the job's rows, decrypted (their notes are read for MAC addresses).
 */
export function ovrcRows(file: OvrcFile, existing: Pick<ItemFields, "category" | "label" | "address" | "notes">[]): OvrcPlan {
  const ips = new Set<string>();
  const macs = new Set<string>();
  const labels = new Set<string>();
  const ssids = new Set<string>();
  for (const r of existing) {
    const text = [r.label, r.address, r.notes].filter(Boolean).join(" ");
    for (const ip of text.match(IP_RE) ?? []) ips.add(ip);
    for (const mac of text.match(MAC_RE) ?? []) macs.add(macKey(mac));
    labels.add(squash(r.label));
    if (r.category === "network" && r.address) ssids.add(squash(r.address));
  }

  const rows: ItemFields[] = [];
  const counts = { outlets: 0, ports: 0, addDevices: 0, addOutlets: 0, addPorts: 0, addWifi: 0, haveDevices: 0, haveNamed: 0, factory: 0 };
  const row = (category: SystemCategory, brand: string | null, label: string, address: string | null, notes: string | null): ItemFields => ({ category, brand, label: label.slice(0, 200), address, port: null, username: null, secret: null, notes });

  for (const d of file.devices) {
    const category = deviceCategory(d);
    const brand = brandOf([d.manufacturer, d.model, d.name].filter(Boolean).join(" ")) ?? d.manufacturer?.trim() ?? null;
    const known = Boolean((d.ip && ips.has(d.ip)) || (d.mac && macs.has(macKey(d.mac))));
    if (known) counts.haveDevices++;
    else {
      counts.addDevices++;
      const notes = [d.model && `Model ${d.model}`, d.mac && `MAC ${d.mac}`, d.firmware && `Firmware ${d.firmware}`, d.service_tag && `Service tag ${d.service_tag}`, d.room && `Room ${d.room}`, d.parent && `Connected to ${d.parent}`, d.status === "offline" && "Offline in OvrC when read"].filter(Boolean).join(" · ");
      rows.push(row(category, brand, d.name, d.ip ?? null, notes || null));
    }
    const named = (list: OvrcNamed[] | undefined, word: "Outlet" | "Port", cat: SystemCategory, key: "addOutlets" | "addPorts") => {
      for (const o of list ?? []) {
        counts[word === "Outlet" ? "outlets" : "ports"]++;
        const what = [isFactoryName(o.name) ? null : o.name.trim(), o.connected?.trim() || null].filter(Boolean).join(" · ");
        if (!what) {
          counts.factory++;
          continue;
        }
        const label = `${d.name} · ${word} ${o.n}`;
        if (labels.has(squash(label))) {
          counts.haveNamed++;
          continue;
        }
        counts[key]++;
        rows.push(row(cat, brand, label, null, what));
      }
    };
    named(d.outlets, "Outlet", "power", "addOutlets");
    named(d.ports, "Port", "network", "addPorts");
  }

  for (const w of file.wifi ?? []) {
    if (ssids.has(squash(w.ssid))) {
      counts.haveNamed++;
      continue;
    }
    counts.addWifi++;
    rows.push(row("network", null, "Wi-Fi", w.ssid, w.notes ?? null));
  }
  return { rows, counts };
}
