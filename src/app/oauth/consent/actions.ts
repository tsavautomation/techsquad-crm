"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { isClaudeRedirect } from "@/lib/mcp/consent";
import { createClient } from "@/lib/supabase/server";

/** CC-a: the person's answer on the consent page. Allow is refused for anything that is not Claude. */
export async function decideConsent(formData: FormData) {
  await requireUser();
  const id = String(formData.get("authorization_id") ?? "");
  const allow = formData.get("decision") === "approve";
  if (!id) redirect("/");
  const supabase = await createClient();
  const { data: details } = await supabase.auth.oauth.getAuthorizationDetails(id);
  if (!details) redirect("/oauth/consent?error=1");
  if (!("authorization_id" in details)) redirect(details.redirect_url);
  const ok = allow && isClaudeRedirect(details.redirect_uri);
  const { data, error } = ok ? await supabase.auth.oauth.approveAuthorization(id, { skipBrowserRedirect: true }) : await supabase.auth.oauth.denyAuthorization(id, { skipBrowserRedirect: true });
  if (error || !data?.redirect_url) redirect("/oauth/consent?error=1");
  redirect(data.redirect_url);
}
