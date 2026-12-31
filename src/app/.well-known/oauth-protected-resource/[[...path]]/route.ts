import { NextResponse } from "next/server";
import { authServer } from "@/lib/mcp/auth";

// CC-a Claude connector: tells Claude which server signs people in for /api/mcp (RFC 9728). Public by design.

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const origin = new URL(request.url).origin;
  return NextResponse.json(
    { resource: `${origin}/api/mcp`, authorization_servers: [authServer()], bearer_methods_supported: ["header"], resource_name: "Tech Squad CRM" },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" } },
  );
}
