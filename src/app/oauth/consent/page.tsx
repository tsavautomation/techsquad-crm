import { redirect } from "next/navigation";
import { Logo } from "@/components/shell/nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { isClaudeRedirect } from "@/lib/mcp/consent";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/i18n/server";
import { decideConsent } from "./actions";

// CC-a Claude connector: the page a person lands on, signed in to the CRM, when they add the CRM to their Claude.
// They see who is asking and choose Allow or Cancel. Supabase sends them here with ?authorization_id=….

export async function generateMetadata() {
  return { title: (await getT())("Connect Claude") };
}

export default async function ConsentPage(props: PageProps<"/oauth/consent">) {
  const user = await requireUser();
  const t = await getT();
  const { authorization_id, error } = await props.searchParams;
  const id = typeof authorization_id === "string" ? authorization_id : "";
  const supabase = await createClient();
  const { data: details } = id ? await supabase.auth.oauth.getAuthorizationDetails(id) : { data: null };
  // Already allowed before: straight back to Claude.
  if (details && !("authorization_id" in details)) redirect(details.redirect_url);
  const trusted = details ? isClaudeRedirect(details.redirect_uri) : false;
  const host = details ? new URL(details.redirect_uri).host : "";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-sm rounded-2xl shadow-card">
        <CardHeader>
          <Logo className="mb-2 size-12" />
          <CardTitle className="text-xl">{t("Connect Claude")}</CardTitle>
          <CardDescription>{t("Signed in as {email}.", { email: user.email })}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm">
          {!details || error ? (
            <p className="text-destructive">{t("This request has expired or was already answered. Go back to Claude and connect again.")}</p>
          ) : (
            <>
              <p>
                {t("{app} is asking to read the CRM as you.", { app: details.client.name || "Claude" })} <span className="text-text-2">{t("The answer goes to {host}.", { host })}</span>
              </p>
              <ul className="list-disc space-y-1 pl-5 text-text-2">
                <li>{t("It can find jobs and read their system details: equipment, IP addresses and logins.")}</li>
                <li>{t("It sees only what your own login sees, and it cannot change anything.")}</li>
                <li>{t("Each password it reads is written to the job's History with your name.")}</li>
              </ul>
              {!trusted && <p className="text-destructive">{t("This request does not come from Claude, so it cannot be allowed.")}</p>}
              <form action={decideConsent} className="flex flex-col gap-2">
                <input type="hidden" name="authorization_id" value={id} />
                {trusted && (
                  <Button type="submit" name="decision" value="approve" className="h-11">
                    {t("Allow")}
                  </Button>
                )}
                <Button type="submit" name="decision" value="deny" variant="outline" className="h-11">
                  {t("Cancel")}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
