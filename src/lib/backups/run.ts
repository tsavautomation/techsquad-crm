import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { gzipSync, strToU8 } from "fflate";
import { etSlot } from "@/lib/engine/schedule";
import { confidentialTables } from "@/lib/files/confidential";
import { deleteItem, listChildren, oneDriveReady, uploadBytes } from "@/lib/files/onedrive";
import { addDays } from "@/lib/schedule/dates";
import { adminDb, hasAdminKey } from "@/lib/supabase/admin";
import { BACKUPS_ROOT, MIN_PAGE, backupFolder, columnsOf, copyDue, pageFor, pkColumns, surplusFolders, toCsv, type BackupKind, type BackupTable } from "./format";
import { loadBackupSettings } from "./settings";

// BK-a Backups: the nightly copy. One backups row per run; each table is read through the service role in
// pages ordered by its primary key, written as <table>.json.gz and <table>.csv into the run's OneDrive folder,
// then noted on the row. A run that outlives the tick's budget keeps its row "running" and is picked up by the
// next tick (the lease stops two ticks working on it at once). When every table is in, a manifest.json closes
// the folder and the sweep removes the folders beyond the copies kept (BK-d: every N days, the newest N kept).

type BackupRow = { id: number; day: string; kind: BackupKind; status: string; folder_path: string; started_at: string; lease_until: string | null; tables: BackupTable[]; bytes: number; rows_total: number };
export type RunResult = { id: number; status: string; tables_done: number; tables_total: number; rows: number; bytes: number; skipped?: string; error?: string };

// BK-b (Fred 2026-11-23, "Copy of 2026-11-22 failed: portal_proposals: canceling statement due to statement
// timeout"): a table with heavy rows (portal_proposals keeps the whole Portal.io proposal, ~30 kB a row;
// calendar_events) does not fit a 1000-row page inside the database's statement timeout. The page halves on a
// timeout and tries again (down to MIN_PAGE), and a table with a one-column key is read by key ("after the last
// id"), so a late page costs the same as the first.
// BK-c (Fred 2026-11-28, Supabase "depleting its Disk IO Budget"): starting every table at 1000 rows made the
// database build ~30 MB pages of portal_proposals in memory, time out, and try again; on the smallest database
// size that stalled it. Every table now starts with a look at MIN_PAGE rows and sizes its pages from their weight.
async function readAll(db: SupabaseClient, table: string, pk: string[]): Promise<Record<string, unknown>[]> {
  const out: Record<string, unknown>[] = [];
  const key = pk.length === 1 ? pk[0] : null;
  let size = MIN_PAGE;
  let sized = false;
  let last: unknown = undefined;
  for (;;) {
    let q = db.from(table).select("*");
    for (const c of pk) q = q.order(c, { ascending: true });
    if (key && last !== undefined) q = q.gt(key, last as string | number);
    const { data, error } = key ? await q.limit(size) : await q.range(out.length, out.length + size - 1);
    if (error) {
      if (/timeout/i.test(error.message) && size > MIN_PAGE) {
        size = Math.max(MIN_PAGE, Math.floor(size / 2));
        continue;
      }
      throw new Error(`${table}: ${error.message}`);
    }
    const rows = (data ?? []) as Record<string, unknown>[];
    out.push(...rows);
    if (rows.length < size) return out;
    if (key) last = rows[rows.length - 1][key];
    if (!sized) {
      sized = true;
      size = pageFor(rows.length, JSON.stringify(rows).length);
    }
  }
}

/** Start or continue a backup. `only` limits it to some tables (the safety copy before a restore). */
export async function runBackup(opts: { kind: BackupKind; budgetMs: number; now?: Date; startedBy?: string | null; only?: string[] }): Promise<RunResult> {
  if (!hasAdminKey()) return { id: 0, status: "skipped", tables_done: 0, tables_total: 0, rows: 0, bytes: 0, skipped: "no admin key" };
  if (!(await oneDriveReady())) return { id: 0, status: "skipped", tables_done: 0, tables_total: 0, rows: 0, bytes: 0, skipped: "OneDrive is not connected" };
  const db = adminDb();
  const now = opts.now ?? new Date();
  const slot = etSlot(now);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(now);
  const deadline = now.getTime() + opts.budgetMs;

  // The row: today's nightly one (new or still running), a manual one left unfinished (continued), or a fresh one.
  let row: BackupRow | null = null;
  if (opts.kind === "nightly") {
    // BK-d: a copy still under way from yesterday is finished first (it used to be abandoned when the date changed).
    const { data: open } = await db.from("backups").select("*").eq("kind", "nightly").eq("status", "running").gte("day", addDays(slot.date, -1)).order("id", { ascending: false }).limit(1).maybeSingle();
    row = open as BackupRow | null;
    if (!row) {
      const { data } = await db.from("backups").select("*").eq("kind", "nightly").eq("day", slot.date).maybeSingle();
      row = data as BackupRow | null;
    }
    if (row && row.status !== "running") return summary(row, "already done");
    if (row && row.lease_until && Date.parse(row.lease_until) > now.getTime()) return summary(row, "another tick is on it");
  } else if (opts.kind === "manual") {
    const { data } = await db.from("backups").select("*").eq("kind", "manual").eq("status", "running").order("id", { ascending: false }).limit(1).maybeSingle();
    row = data as BackupRow | null;
    if (row && row.lease_until && Date.parse(row.lease_until) > now.getTime()) return summary(row, "another tick is on it");
  }
  if (!row) {
    const { data, error } = await db
      .from("backups")
      .insert({ day: slot.date, kind: opts.kind, folder_path: backupFolder(opts.kind, slot.date, time), started_by: opts.startedBy ?? null, lease_until: new Date(deadline + 120_000).toISOString() })
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") return { id: 0, status: "skipped", tables_done: 0, tables_total: 0, rows: 0, bytes: 0, skipped: "already started" };
      throw new Error(`backups: ${error.message}`);
    }
    row = data as BackupRow;
  } else {
    await db.from("backups").update({ lease_until: new Date(deadline + 120_000).toISOString() }).eq("id", row.id);
  }

  const { data: list, error: le } = await db.rpc("backup_tables");
  if (le) throw new Error(`backup_tables: ${le.message}`);
  const confidential = confidentialTables();
  let tables = ((list ?? []) as { table_name: string; pk: string }[]).filter((t) => !confidential.has(t.table_name)); // OD-e
  if (opts.only) tables = tables.filter((t) => opts.only!.includes(t.table_name));
  const done = new Map(row.tables.map((t) => [t.name, t]));

  try {
    for (const t of tables) {
      if (done.has(t.table_name)) continue;
      if (Date.now() > deadline) break;
      const rows = await readAll(db, t.table_name, pkColumns(t.pk));
      const json = gzipSync(strToU8(JSON.stringify(rows)), { level: 6 });
      const [jsonItem, csvItem] = await Promise.all([
        uploadBytes(row.folder_path, `${t.table_name}.json.gz`, Buffer.from(json)),
        uploadBytes(row.folder_path, `${t.table_name}.csv`, Buffer.from(toCsv(rows, columnsOf(rows)), "utf8")),
      ]);
      const entry: BackupTable = { name: t.table_name, rows: rows.length, bytes: (jsonItem.size ?? json.length) + (csvItem.size ?? 0), json_id: jsonItem.id, csv_id: csvItem.id };
      done.set(t.table_name, entry);
      row.tables = [...done.values()];
      row.bytes = row.tables.reduce((s, x) => s + x.bytes, 0);
      row.rows_total = row.tables.reduce((s, x) => s + x.rows, 0);
      await db.from("backups").update({ tables: row.tables, bytes: row.bytes, rows_total: row.rows_total, lease_until: new Date(Date.now() + opts.budgetMs + 120_000).toISOString() }).eq("id", row.id);
    }
    const finished = tables.every((t) => done.has(t.table_name));
    if (finished) {
      const manifest = { day: row.day, kind: row.kind, folder: row.folder_path, generated_at: new Date().toISOString(), tables: row.tables.map(({ name, rows, bytes }) => ({ name, rows, bytes })) };
      await uploadBytes(row.folder_path, "manifest.json", Buffer.from(JSON.stringify(manifest, null, 2), "utf8"));
      await db.from("backups").update({ status: "done", finished_at: new Date().toISOString(), lease_until: null }).eq("id", row.id);
      row.status = "done";
      if (opts.kind === "nightly") await sweep(db);
    } else {
      await db.from("backups").update({ lease_until: new Date().toISOString() }).eq("id", row.id); // free for the next tick / click
    }
    return { ...summary(row), tables_total: tables.length };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await db.from("backups").update({ status: "failed", error: message, finished_at: new Date().toISOString(), lease_until: null }).eq("id", row.id);
    return { ...summary(row), status: "failed", error: message };
  }
}

function summary(row: BackupRow, skipped?: string): RunResult {
  return { id: row.id, status: row.status, tables_done: row.tables.length, tables_total: row.tables.length, rows: row.rows_total, bytes: row.bytes, ...(skipped ? { skipped } : {}) };
}

/** BK-d: keep the newest complete scheduled copies; remove the OneDrive folders older than them and mark their rows expired. Never throws. */
async function sweep(db: SupabaseClient) {
  try {
    const { keep_copies } = await loadBackupSettings(db);
    const { data: kept } = await db.from("backups").select("day").eq("kind", "nightly").eq("status", "done").order("day", { ascending: false }).limit(keep_copies);
    const children = await listChildren(BACKUPS_ROOT);
    const old = surplusFolders(children.filter((c) => c.folder).map((c) => c.name), ((kept ?? []) as { day: string }[]).map((r) => r.day), keep_copies);
    for (const name of old) {
      const item = children.find((c) => c.name === name)!;
      await deleteItem(item.id);
      await db.from("onedrive_folders").delete().like("path", `${BACKUPS_ROOT}/${name}%`);
      await db.from("backups").update({ status: "expired", tables: [] }).eq("folder_path", `${BACKUPS_ROOT}/${name}`).neq("status", "running");
    }
  } catch {
    // the next copy tries again
  }
}

/**
 * OD-e: remove confidential tables from copies already in OneDrive (written before a table was marked private).
 * Idempotent; runs at every tick and before a manual copy. Returns how many files were removed.
 */
export async function purgeConfidentialCopies(db: SupabaseClient): Promise<number> {
  const confidential = confidentialTables();
  const { data } = await db.from("backups").select("id, tables").neq("status", "expired");
  let removed = 0;
  for (const b of (data ?? []) as { id: number; tables: BackupTable[] }[]) {
    const bad = b.tables.filter((t) => confidential.has(t.name));
    if (!bad.length) continue;
    for (const t of bad) {
      await deleteItem(t.json_id);
      if (t.csv_id) await deleteItem(t.csv_id);
      removed++;
    }
    const tables = b.tables.filter((t) => !confidential.has(t.name));
    await db.from("backups").update({ tables, bytes: tables.reduce((s, x) => s + x.bytes, 0), rows_total: tables.reduce((s, x) => s + x.rows, 0) }).eq("id", b.id);
  }
  return removed;
}

/**
 * The tick's step: continue a copy under way, or, from the configured hour on, start the scheduled one when it is
 * due (BK-d: every `every_days` days from the last complete copy; a failed one is tried again the next night).
 */
export async function nightlyBackupStep(now: Date, budgetMs: number): Promise<RunResult | { skipped: string }> {
  if (!hasAdminKey()) return { skipped: "no admin key" };
  const db = adminDb();
  if (await oneDriveReady()) await purgeConfidentialCopies(db).catch(() => undefined);
  const settings = await loadBackupSettings(db);
  const slot = etSlot(now);
  // A manual copy that outlived its request (240 s) is finished here first, then tonight's copy.
  const { data: stale } = await db.from("backups").select("id").eq("kind", "manual").eq("status", "running").lt("lease_until", now.toISOString()).limit(1);
  if (stale?.length) return runBackup({ kind: "manual", budgetMs, now });
  // A copy that never finished (older than yesterday) is closed as failed, so it stops showing as running.
  await db.from("backups").update({ status: "failed", error: "Did not finish", finished_at: now.toISOString(), lease_until: null }).eq("kind", "nightly").eq("status", "running").lt("day", addDays(slot.date, -1));
  // A copy under way (today's, or yesterday's past midnight) continues at every tick, whatever the hour.
  const { data: open } = await db.from("backups").select("id").eq("kind", "nightly").eq("status", "running").gte("day", addDays(slot.date, -1)).limit(1);
  if (open?.length) return runBackup({ kind: "nightly", budgetMs, now });
  if (Number(slot.hour) < settings.hour) return { skipped: `before ${settings.hour}:00` };
  const { data: done } = await db.from("backups").select("day").eq("kind", "nightly").in("status", ["done", "expired"]).order("day", { ascending: false }).limit(1).maybeSingle();
  const last = (done as { day: string } | null)?.day ?? null;
  if (last && !copyDue(slot.date, last, settings.every_days)) return { skipped: `next copy on ${addDays(last, settings.every_days)}` };
  return runBackup({ kind: "nightly", budgetMs, now });
}
