// CC-a Claude connector: the wire format (Model Context Protocol over HTTP, JSON-RPC 2.0), kept pure so it can be
// tested without a server. The connector is stateless: every POST carries one message (or a batch) and gets JSON back.

export type ToolResult = { text: string; isError?: boolean };

export type ToolDef = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  /** Every tool of this connector only reads, except that reading a password leaves a line in the project's History. */
  readOnly: boolean;
};

export type ServerInfo = { name: string; title: string; version: string; instructions: string };

const SUPPORTED = ["2025-11-25", "2025-06-18", "2025-03-26"];

type Rpc = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };
type Reply = { jsonrpc: "2.0"; id: string | number | null; result?: unknown; error?: { code: number; message: string } };

const fail = (id: Reply["id"], code: number, message: string): Reply => ({ jsonrpc: "2.0", id, error: { code, message } });

/** Answer one message. Null = nothing to send back (a notification). */
export async function answer(msg: unknown, info: ServerInfo, tools: ToolDef[], call: (name: string, args: Record<string, unknown>) => Promise<ToolResult>): Promise<Reply | null> {
  const m = (msg && typeof msg === "object" ? msg : {}) as Rpc;
  const hasId = typeof m.id === "string" || typeof m.id === "number";
  const id = hasId ? (m.id as string | number) : null;
  if (m.jsonrpc !== "2.0" || typeof m.method !== "string") return fail(id, -32600, "Invalid request");
  if (!hasId) return null;
  const params = (m.params && typeof m.params === "object" ? m.params : {}) as Record<string, unknown>;
  switch (m.method) {
    case "initialize": {
      const asked = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
          capabilities: { tools: {} },
          serverInfo: { name: info.name, title: info.title, version: info.version },
          instructions: info.instructions,
        },
      };
    }
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: tools.map((t) => ({
            name: t.name,
            title: t.title,
            description: t.description,
            inputSchema: t.inputSchema,
            annotations: { title: t.title, readOnlyHint: t.readOnly, destructiveHint: false, idempotentHint: true, openWorldHint: false },
          })),
        },
      };
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      if (!tools.some((t) => t.name === name)) return fail(id, -32602, `Unknown tool: ${name}`);
      const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<string, unknown>;
      let r: ToolResult;
      try {
        r = await call(name, args);
      } catch (e) {
        r = { text: `The CRM could not answer: ${e instanceof Error ? e.message : String(e)}`, isError: true };
      }
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: r.text }], isError: Boolean(r.isError) } };
    }
    default:
      return fail(id, -32601, `Method not found: ${m.method}`);
  }
}

/** Answer a POST body: one message or a batch. Null = no body to send (only notifications came in). */
export async function answerBody(body: unknown, info: ServerInfo, tools: ToolDef[], call: (name: string, args: Record<string, unknown>) => Promise<ToolResult>): Promise<Reply | Reply[] | null> {
  if (Array.isArray(body)) {
    if (!body.length) return fail(null, -32600, "Invalid request");
    const out: Reply[] = [];
    for (const m of body) {
      const r = await answer(m, info, tools, call);
      if (r) out.push(r);
    }
    return out.length ? out : null;
  }
  return answer(body, info, tools, call);
}
