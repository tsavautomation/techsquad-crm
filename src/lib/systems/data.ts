import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decrypt, encrypt, isEncrypted } from "@/lib/crypto";
import type { ItemFields, SystemItem, SystemSource } from "./engine";

// SD-a System Credentials and Details: reading and writing the rows (project_system_items). The password and the
// notes are encrypted at rest (ENCRYPTION_KEY): the notes too, because lines of the old text that could not be
// sorted are kept there as written and may hold a password.

const COLS = "id, project_id, category, brand, label, address, port, username, secret, notes, source, source_note, position";

function open(v: string | null): string | null {
  if (!v) return null;
  if (!isEncrypted(v)) return v;
  try {
    return decrypt(v);
  } catch {
    return "(cannot be read: encryption key changed)";
  }
}
const seal = (v: string | null) => (v ? encrypt(v) : null);

/** The rows of a project, decrypted, in card order. Null when they cannot be read (table not there yet). */
export async function loadSystemItems(db: SupabaseClient, projectId: number): Promise<SystemItem[] | null> {
  const { data, error } = await db.from("project_system_items").select(COLS).eq("project_id", projectId).is("deleted_at", null).order("position").order("id");
  if (error) return null;
  return ((data ?? []) as SystemItem[]).map((r) => ({ ...r, secret: open(r.secret), notes: open(r.notes) }));
}

/** Add rows to a project (service role). Positions continue after the rows already there. */
export async function insertSystemItems(
  admin: SupabaseClient,
  projectId: number,
  items: (ItemFields & { source?: SystemSource; source_note?: string | null })[],
  defaults: { source: SystemSource; source_note?: string | null; actor?: string | null },
): Promise<{ ok: true; count: number } | { ok: false; message: string }> {
  if (!items.length) return { ok: true, count: 0 };
  const { data: last, error: readError } = await admin.from("project_system_items").select("position").eq("project_id", projectId).order("position", { ascending: false }).limit(1);
  if (readError) return { ok: false, message: readError.message };
  const start = ((last ?? []) as { position: number }[])[0]?.position ?? 0;
  const rows = items.map((i, k) => ({
    project_id: projectId,
    category: i.category,
    brand: i.brand,
    label: i.label,
    address: i.address,
    port: i.port,
    username: i.username,
    secret: seal(i.secret),
    notes: seal(i.notes),
    source: i.source ?? defaults.source,
    source_note: i.source_note ?? defaults.source_note ?? null,
    position: start + k + 1,
    created_by: defaults.actor ?? null,
    updated_by: defaults.actor ?? null,
  }));
  for (let at = 0; at < rows.length; at += 200) {
    const { error } = await admin.from("project_system_items").insert(rows.slice(at, at + 200));
    if (error) return { ok: false, message: error.message };
  }
  return { ok: true, count: rows.length };
}

/** The stored form of the fields of one row, for an update. */
export function sealFields(i: ItemFields) {
  return { category: i.category, brand: i.brand, label: i.label, address: i.address, port: i.port, username: i.username, secret: seal(i.secret), notes: seal(i.notes) };
}
