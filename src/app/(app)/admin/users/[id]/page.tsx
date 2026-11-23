import { notFound } from "next/navigation";
import { PushEventsForm } from "@/components/admin/push-events-form";
import { PermissionChecklist, type OtherPerson } from "@/components/admin/permission-checklist";
import { ImpersonateButton } from "@/components/admin/impersonate-button";
import { UserForm } from "@/components/admin/user-forms";
import { requireUser } from "@/lib/auth/session";
import { availableChecklist } from "@/lib/permissions/checklist";
import { recordsDb } from "@/lib/records/data";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("User") };
}

/**
 * Every grant of the people in `ids`, read in pages: PostgREST returns at most 1000 rows per request and the
 * table passed that (1,622 on 2026-11-23), so "Copy from" got people with no keys and ticked nothing.
 */
async function grantsOf(db: Awaited<ReturnType<typeof recordsDb>>, ids: string[]): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (!ids.length) return out;
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("user_permissions").select("user_id, permission_key").in("user_id", ids).order("user_id").order("permission_key").range(from, from + 999);
    if (error) throw new Error(`permissions: ${error.message}`);
    const page = (data ?? []) as { user_id: string; permission_key: string }[];
    for (const g of page) out.set(g.user_id, [...(out.get(g.user_id) ?? []), g.permission_key]);
    if (page.length < 1000) return out;
  }
}

type Profile = { id: string; email: string; first_name: string | null; last_name: string | null; active: boolean; is_admin: boolean; push_events: string[] | null };

export default async function UserPage(props: PageProps<"/admin/users/[id]">) {
  const t = await getT();
  const me = await requireUser();
  if (!me.permissions.has("site.admin.members")) notFound();
  const { id } = await props.params;
  const db = await recordsDb();
  const [{ data: p }, { data: catalogue }, { data: people }, { data: signIns }] = await Promise.all([
    db.from("profiles").select("id, email, first_name, last_name, active, is_admin, push_events").eq("id", id).maybeSingle(),
    db.from("permissions").select("key"),
    db.from("profiles").select("id, email, first_name, last_name, is_admin").eq("active", true).is("contact_id", null).neq("id", id).order("first_name"),
    db.rpc("user_last_sign_in"),
  ]);
  // F11-b: a login that never signed in can be deleted for good (administrators).
  const neverSignedIn = !((signIns ?? []) as { id: string; last_sign_in_at: string | null }[]).find((r) => r.id === id)?.last_sign_in_at;
  if (!p) notFound();
  const profile = p as Profile;
  const name = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.email;
  const sections = availableChecklist(new Set(((catalogue ?? []) as { key: string }[]).map((x) => x.key)));
  // This person and the people offered in "Copy from", every grant of each (never a cut-off list: saving a
  // checklist that was read short would take the missing permissions away).
  const byUser = await grantsOf(db, [profile.id, ...((people ?? []) as { id: string }[]).map((o) => o.id)]);
  const others: OtherPerson[] = ((people ?? []) as Omit<Profile, "active">[]).map((o) => ({
    id: o.id,
    name: [o.first_name, o.last_name].filter(Boolean).join(" ") || o.email,
    isAdmin: o.is_admin,
    keys: byUser.get(o.id) ?? [],
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-20">
      <h1 className="text-[21px] font-semibold tracking-tight md:text-2xl">{name}</h1>
      <section className="rounded-2xl border bg-card px-[18px] py-4 shadow-card">
        <h2 className="mb-3 text-[15px] font-semibold tracking-tight">{t("Login")}</h2>
        <UserForm userId={profile.id} email={profile.email} initial={{ firstName: profile.first_name ?? "", lastName: profile.last_name ?? "", active: profile.active }} can={{ edit: true, link: true, delete: me.isSysadmin && neverSignedIn }} isMe={me.id === profile.id} />
      </section>
      {me.isSysadmin && me.id !== profile.id && profile.active && (
        <section className="rounded-2xl border bg-card px-[18px] py-4 shadow-card">
          <h2 className="mb-3 text-[15px] font-semibold tracking-tight">{t("See the CRM as this person")}</h2>
          <ImpersonateButton userId={profile.id} name={name} />
        </section>
      )}
      <section className="rounded-2xl border bg-card px-[18px] py-4 shadow-card">
        <h2 className="mb-3 text-[15px] font-semibold tracking-tight">{t("Push notifications")}</h2>
        <PushEventsForm userId={profile.id} initial={profile.push_events ?? []} canEdit={me.isSysadmin} />
      </section>
      <PermissionChecklist key={profile.id} userId={profile.id} initialAdmin={profile.is_admin} initialKeys={byUser.get(profile.id) ?? []} sections={sections} others={others} canEdit={me.isSysadmin} isMe={me.id === profile.id} />
    </div>
  );
}
