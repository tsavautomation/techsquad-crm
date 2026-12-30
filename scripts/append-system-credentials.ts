/**
 * DB-a (Fred 2026-12-29): append prepared text blocks to the System Credentials of projects. Nothing that is
 * already in the field is changed: the block goes underneath, after an empty line, encrypted like the rest.
 *
 * The plan file is built outside the repo (it holds passwords) and never committed:
 *   { "plan": [{ "id": 1026, "title": "…", "add": "--- Spreadsheet \"…\" … ---\n…" }] }
 *
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/append-system-credentials.ts <plan.json>
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/append-system-credentials.ts <plan.json> --apply --backup <new file>
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/append-system-credentials.ts <plan.json> --verify
 *
 * --apply needs --backup: the stored (encrypted) value of every project of the plan is saved there first, so a
 * project can be put back exactly. A project whose field changed between the read and the write is skipped, and
 * a block that is already in the field is not added twice, so the command can be run again.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { decrypt, encrypt, isEncrypted } from "../src/lib/crypto";

const MAX = 20000; // projects.system_credentials maxLength in the registry
const FILE = process.argv[2];
const APPLY = process.argv.includes("--apply");
const VERIFY = process.argv.includes("--verify");
const backupAt = process.argv.indexOf("--backup");
const BACKUP = backupAt > 0 ? process.argv[backupAt + 1] : undefined;
if (!FILE) throw new Error("pass the plan file");
if (APPLY && !BACKUP) throw new Error("--apply needs --backup <new file>");
if (APPLY && BACKUP && existsSync(BACKUP)) throw new Error(`backup file already exists: ${BACKUP}`);

type Item = { id: number; title: string; add: string };
type Row = { id: number; title: string | null; system_credentials: string | null; updated_at: string | null; deleted_at: string | null; archived_at: string | null };
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const plain = (v: string | null) => (v ? (isEncrypted(v) ? decrypt(v) : v) : "");
/** The first line of a block names its source; it is how a block already written is recognised. */
const marker = (add: string) => add.split("\n")[0];

async function read(ids: number[]): Promise<Map<number, Row>> {
  const out = new Map<number, Row>();
  for (let at = 0; at < ids.length; at += 100) {
    const { data, error } = await db.from("projects").select("id, title, system_credentials, updated_at, deleted_at, archived_at").in("id", ids.slice(at, at + 100));
    if (error) throw new Error(error.message);
    for (const r of (data ?? []) as Row[]) out.set(r.id, r);
  }
  return out;
}

async function main() {
  const items = (JSON.parse(readFileSync(FILE, "utf8")).plan as Item[]).filter((x) => x.add);
  const rows = await read(items.map((x) => x.id));
  const todo: { item: Item; row: Row; before: string; merged: string }[] = [];
  let already = 0, problems = 0;
  for (const item of items) {
    const row = rows.get(item.id);
    if (!row) { problems++; console.log(`  ! project #${item.id} ${item.title}: not in the CRM`); continue; }
    if (row.deleted_at || row.archived_at) { problems++; console.log(`  ! project #${item.id} ${row.title}: deleted or archived, left alone`); continue; }
    const before = plain(row.system_credentials);
    if (before.includes(marker(item.add))) { already++; continue; }
    const merged = before.trim() ? `${before.replace(/\s+$/, "")}\n\n${item.add}` : item.add;
    if (merged.length > MAX) { problems++; console.log(`  ! project #${item.id} ${row.title}: ${merged.length} characters, over the limit of ${MAX}`); continue; }
    todo.push({ item, row, before, merged });
  }

  if (VERIFY) {
    let ok = 0;
    for (const item of items) {
      const now = plain(rows.get(item.id)?.system_credentials ?? null);
      if (now.endsWith(item.add) || now.includes(item.add)) ok++;
      else console.log(`  ! project #${item.id} ${item.title}: the block is not in the field`);
    }
    console.log(`${ok} of ${items.length} projects hold their block.`);
    return;
  }

  console.log(`${items.length} projects in the plan: ${todo.length} to write (${todo.filter((t) => t.before.trim()).length} keep their text and gain a block, ${todo.filter((t) => !t.before.trim()).length} were empty), ${already} already hold the block, ${problems} with a problem.`);
  if (!APPLY) { console.log("Dry run. Add --apply --backup <new file>."); return; }
  if (problems) throw new Error("solve the problems above first; nothing was written");

  writeFileSync(BACKUP!, JSON.stringify({ at: new Date().toISOString(), note: "projects.system_credentials exactly as stored (encrypted) before DB-a", rows: todo.map((t) => ({ id: t.row.id, title: t.row.title, updated_at: t.row.updated_at, system_credentials: t.row.system_credentials })) }, null, 1));
  console.log(`Backup of ${todo.length} projects written to ${BACKUP}`);

  let written = 0, skipped = 0;
  const failed: string[] = [];
  for (const t of todo) {
    // Only where the field still holds exactly what was read: someone's edit in between is never overwritten.
    let q = db.from("projects").update({ system_credentials: encrypt(t.merged) }).eq("id", t.row.id);
    q = t.row.system_credentials === null ? q.is("system_credentials", null) : q.eq("system_credentials", t.row.system_credentials);
    const { data, error } = await q.select("id, system_credentials");
    if (error) { failed.push(`#${t.row.id} ${t.row.title}: ${error.message}`); continue; }
    const saved = (data as { id: number; system_credentials: string | null }[] | null)?.[0];
    if (!saved) { skipped++; console.log(`  skipped #${t.row.id} ${t.row.title}: changed since it was read`); continue; }
    const now = plain(saved.system_credentials);
    if (!(now.startsWith(t.before.replace(/\s+$/, "")) && now.endsWith(t.item.add))) { failed.push(`#${t.row.id} ${t.row.title}: read back differently`); continue; }
    written++;
  }
  console.log(`${written} projects written, ${skipped} skipped (changed since read), ${failed.length} failed.`);
  if (failed.length) { console.log("Failed:\n" + failed.map((f) => "  " + f).join("\n")); process.exitCode = 1; }
}
main().catch((e) => { console.error(e); process.exit(1); });
