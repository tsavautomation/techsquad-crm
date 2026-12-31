// CC-a Claude connector: which apps may be given access on the consent page. Supabase lets any app register itself
// (that is how Claude connects with no setup on our side), so the page only offers Allow when the answer goes back to
// Claude itself: Claude's own callback address, or a program on the person's own computer (Claude Code).

const CLAUDE_HOSTS = ["claude.ai", "claude.com"];

export function isClaudeRedirect(redirectUri: string): boolean {
  let u: URL;
  try {
    u = new URL(redirectUri);
  } catch {
    return false;
  }
  if (u.protocol === "https:" && CLAUDE_HOSTS.includes(u.hostname)) return u.pathname === "/api/mcp/auth_callback";
  return u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1");
}
