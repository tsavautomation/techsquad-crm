"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { getRecord } from "@/lib/records/data";
import { adminDb, hasAdminKey } from "@/lib/supabase/admin";
import { getTable } from "@/registry";
import { canDo } from "@/registry/permissions";
import { recordHref } from "@/registry/routes";
import { insertSystemItems, sealFields } from "./data";
import { ItemFieldsSchema, SYSTEM_LABEL } from "./engine";

// SD-a System Credentials and Details: add, change and remove a row (people who may edit projects). Every change
// leaves a line in the project's History, without the password.

type Result = { ok: true } | { ok: false; message: string };

async function gate(projectId: number): Promise<{ ok: true; userId: string } | { ok: false; message: string }> {
  const user = await requireUser();
  if (!canDo(user.permissions, getTable("projects"), "modify", getTable)) return { ok: false, message: "You don't have permission to do that." };
  if (!hasAdminKey()) return { ok: false, message: "The server has no admin key." };
  if (!(await getRecord(getTable("projects"), projectId))) return { ok: false, message: "This project no longer exists or you can't see it." };
  return { ok: true, userId: user.id };
}

async function log(projectId: number, actor: string, note: string) {
  await adminDb().from("audit_log").insert({ table_name: "projects", record_id: projectId, action: "update", actor, changes: { system_details: [null, note] } });
}

/** Add a row (no id) or change one. */
export async function saveSystemItemAction(projectId: number, id: number | null, input: unknown): Promise<Result> {
  const g = await gate(projectId);
  if (!g.ok) return g;
  const parsed = ItemFieldsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Give the item a name." };
  const item = parsed.data;
  const admin = adminDb();
  const what = `${SYSTEM_LABEL[item.category]} › ${[item.brand, item.label].filter(Boolean).join(" ")}`;
  if (id === null) {
    const r = await insertSystemItems(admin, projectId, [item], { source: "manual", actor: g.userId });
    if (!r.ok) return r;
    await log(projectId, g.userId, `Added: ${what}`);
  } else {
    const { data, error } = await admin
      .from("project_system_items")
      .update({ ...sealFields(item), updated_at: new Date().toISOString(), updated_by: g.userId })
      .eq("id", id)
      .eq("project_id", projectId)
      .is("deleted_at", null)
      .select("id");
    if (error) return { ok: false, message: error.message };
    if (!data?.length) return { ok: false, message: "This item is already gone." };
    await log(projectId, g.userId, `Changed: ${what}`);
  }
  revalidatePath(recordHref(getTable("projects"), projectId));
  return { ok: true };
}

/** Take a row off the list (kept in the database as deleted, so it can be put back). */
export async function removeSystemItemAction(projectId: number, id: number): Promise<Result> {
  const g = await gate(projectId);
  if (!g.ok) return g;
  const { data, error } = await adminDb()
    .from("project_system_items")
    .update({ deleted_at: new Date().toISOString(), updated_by: g.userId })
    .eq("id", id)
    .eq("project_id", projectId)
    .is("deleted_at", null)
    .select("category, brand, label");
  if (error) return { ok: false, message: error.message };
  const row = ((data ?? []) as { category: keyof typeof SYSTEM_LABEL; brand: string | null; label: string }[])[0];
  if (!row) return { ok: false, message: "This item is already gone." };
  await log(projectId, g.userId, `Removed: ${SYSTEM_LABEL[row.category]} › ${[row.brand, row.label].filter(Boolean).join(" ")}`);
  revalidatePath(recordHref(getTable("projects"), projectId));
  return { ok: true };
}
