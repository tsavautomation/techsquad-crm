/**
 * OV-c (Fred 2027-01-02): bring what OvrC knows about a job's site into System Credentials and Details
 * (project_system_items, source "ovrc"): the devices (name, model, IP, MAC, firmware), the WattBox outlet names,
 * the switch port names, and the Wi-Fi network names. OvrC has no public API: the data is read from app.ovrc.com
 * in the browser and kept as one JSON file per job OUTSIDE the repo (see OvrcFile below).
 *
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/ovrc-import.ts <file.json> [more.json ...]
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/ovrc-import.ts <file.json> --apply
 *
 * Without --apply nothing is written: it prints what would be added and what is already there. Rows are only
 * ever added: nothing existing is changed or removed. A device already on the job (same IP or same MAC in any
 * row) is left out, so are an outlet or port already listed under the same name, and outlets / ports that still
 * carry a factory name ("Outlet 3", "Port 7", "Controlled 1"). With --apply the job's rows as stored are first
 * copied to --backup-dir (default C:\Users\DJFRED\Desktop\CRM-recovery\backups).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { insertSystemItems, loadSystemItems } from "../src/lib/systems/data";
import { ovrcRows, type OvrcFile } from "../src/lib/systems/ovrc";

const arg = (name: string) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : undefined;
};
const APPLY = process.argv.includes("--apply");
const BACKUP_DIR = arg("--backup-dir") ?? "C:\\Users\\DJFRED\\Desktop\\CRM-recovery\\backups";
const files = process.argv.slice(2).filter((a, i, all) => a.endsWith(".json") && all[i - 1] !== "--backup-dir");
if (!files.length) throw new Error("give at least one OvrC file: scripts/ovrc-import.ts <file.json> [--apply]");

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

async function main() {
  let total = 0;
  for (const file of files) {
    const data = JSON.parse(readFileSync(file, "utf8")) as OvrcFile;
    const { data: project, error } = await db.from("projects").select("id, title").eq("id", data.project_id).is("deleted_at", null).maybeSingle();
    if (error || !project) throw new Error(`job ${data.project_id} not found (${file})`);
    const existing = await loadSystemItems(db, data.project_id);
    if (!existing) throw new Error(`cannot read the rows of job ${data.project_id}`);
    const plan = ovrcRows(data, existing);
    console.log(`\n#${project.id} ${project.title}  ←  OvrC "${data.customer}" / ${data.location}`);
    console.log(`  in OvrC: ${data.devices.length} devices, ${plan.counts.outlets} outlets, ${plan.counts.ports} ports, ${data.wifi?.length ?? 0} Wi-Fi networks`);
    console.log(`  to add: ${plan.rows.length} rows (${plan.counts.addDevices} devices, ${plan.counts.addOutlets} outlets, ${plan.counts.addPorts} ports, ${plan.counts.addWifi} Wi-Fi)`);
    console.log(`  left out: ${plan.counts.haveDevices} devices + ${plan.counts.haveNamed} outlets/ports/Wi-Fi already on the job, ${plan.counts.factory} with a factory name`);
    for (const r of plan.rows) console.log(`    + [${r.category}] ${r.label}${r.address ? ` — ${r.address}` : ""}${r.notes ? ` — ${r.notes}` : ""}`);
    total += plan.rows.length;
    if (!APPLY || !plan.rows.length) continue;

    const { data: stored, error: readError } = await db.from("project_system_items").select("*").eq("project_id", data.project_id).order("id").range(0, 999);
    if (readError) throw new Error(readError.message);
    mkdirSync(BACKUP_DIR, { recursive: true });
    const backup = join(BACKUP_DIR, `system-items-${data.project_id}-before-OV-c-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(backup, JSON.stringify(stored, null, 1));
    const done = await insertSystemItems(db, data.project_id, plan.rows, { source: "ovrc", source_note: `OvrC devices, read ${usDate(data.read_at)}` });
    if (!done.ok) throw new Error(`job ${data.project_id}: ${done.message}`);
    console.log(`  WRITTEN ${done.count} rows (backup of the ${stored?.length ?? 0} rows before: ${backup})`);
  }
  console.log(`\n${APPLY ? "written" : "dry run, nothing written"}: ${total} rows over ${files.length} job(s)`);
}

function usDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${m}/${d}/${y}`;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
