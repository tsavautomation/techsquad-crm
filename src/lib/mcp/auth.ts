import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/env";

// CC-a Claude connector: who is asking. Claude sends the access token it got when the person signed in with their
// own CRM login (Supabase's OAuth server). The token is checked against the project's public keys, and every query
// then runs as that person, so the same row-level rules as on the screens decide what they can read.

export type ConnectorUser = { id: string; name: string; db: SupabaseClient; permissions: ReadonlySet<string>; isSysadmin: boolean };

export const authServer = () => `${supabaseEnv().url.replace(/\/$/, "")}/auth/v1`;

/** The person behind a request, or null when the token is missing, bad, or belongs to a login that may not use the staff app. */
export async function connectorUser(request: Request): Promise<ConnectorUser | null> {
  const header = request.headers.get("authorization") ?? "";
  const token = /^Bearer\s+(.+)$/i.exec(header)?.[1]?.trim();
  if (!token) return null;
  const { url, key } = supabaseEnv();
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  // A token that is not even a token makes getClaims throw: that is a refusal like any other.
  const id = await db.auth.getClaims(token).then(
    ({ data, error }) => (error ? null : (data?.claims?.sub ?? null)),
    () => null,
  );
  if (!id) return null;
  const { data: profile } = await db.from("profiles").select("first_name, last_name, email, active, contact_id, is_admin").eq("id", id).maybeSingle();
  const p = profile as { first_name: string | null; last_name: string | null; email: string; active: boolean; contact_id: number | null; is_admin: boolean | null } | null;
  // Deactivated logins and customer-portal logins have no place here.
  if (!p?.active || p.contact_id) return null;
  // The same permission list the screens use: it decides which record types and fields this person may read.
  const { data: perms, error } = await db.rpc("my_permissions");
  if (error) return null;
  return { id, name: [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email, db, permissions: new Set((perms as string[] | null) ?? []), isSysadmin: Boolean(p.is_admin) };
}
