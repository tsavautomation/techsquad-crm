import { NextResponse } from "next/server";
import { connectorUser } from "@/lib/mcp/auth";
import { answerBody } from "@/lib/mcp/protocol";
import { callTool, SERVER_INFO, TOOLS } from "@/lib/mcp/tools";

// CC-a Claude connector: the address people add in Claude (Settings › Connectors › Add custom connector):
// https://<site>/api/mcp. Without a valid sign-in it answers 401 and points Claude to the sign-in server.

export const dynamic = "force-dynamic";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, mcp-protocol-version, mcp-session-id", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Expose-Headers": "WWW-Authenticate" };

function unauthorized(request: Request) {
  const meta = `${new URL(request.url).origin}/.well-known/oauth-protected-resource/api/mcp`;
  return new NextResponse(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...CORS, "Content-Type": "application/json", "WWW-Authenticate": `Bearer resource_metadata="${meta}"` } });
}

export async function POST(request: Request) {
  const user = await connectorUser(request);
  if (!user) return unauthorized(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: CORS });
  }
  const reply = await answerBody(body, SERVER_INFO, TOOLS, (name, args) => callTool(user, name, args));
  if (!reply) return new NextResponse(null, { status: 202, headers: CORS });
  return NextResponse.json(reply, { headers: { ...CORS, "Cache-Control": "no-store" } });
}

/** No server-to-client stream is offered: the connector only answers questions. */
export async function GET(request: Request) {
  if (!(await connectorUser(request))) return unauthorized(request);
  return new NextResponse(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
}

export const DELETE = () => new NextResponse(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
export const OPTIONS = () => new NextResponse(null, { status: 204, headers: CORS });
