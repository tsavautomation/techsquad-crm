import { describe, expect, it } from "vitest";
import { isClaudeRedirect } from "@/lib/mcp/consent";
import { answer, answerBody, type ServerInfo, type ToolDef } from "@/lib/mcp/protocol";

const INFO: ServerInfo = { name: "crm", title: "CRM", version: "1", instructions: "x" };
const TOOLS: ToolDef[] = [{ name: "find", title: "Find", description: "d", inputSchema: { type: "object" }, readOnly: true }];
const call = async (name: string, args: Record<string, unknown>) => {
  if (args.boom) throw new Error("down");
  return { text: `${name}:${String(args.q ?? "")}` };
};

describe("CC-a Claude connector: wire format", () => {
  it("answers initialize with a version Claude asked for, or its own newest", async () => {
    const a = await answer({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } }, INFO, TOOLS, call);
    expect((a?.result as { protocolVersion: string }).protocolVersion).toBe("2025-06-18");
    const b = await answer({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "1999-01-01" } }, INFO, TOOLS, call);
    expect((b?.result as { protocolVersion: string }).protocolVersion).toBe("2025-11-25");
  });
  it("lists the tools as read-only", async () => {
    const a = await answer({ jsonrpc: "2.0", id: "x", method: "tools/list" }, INFO, TOOLS, call);
    const tools = (a?.result as { tools: { name: string; annotations: { readOnlyHint: boolean } }[] }).tools;
    expect(tools.map((t) => t.name)).toEqual(["find"]);
    expect(tools[0].annotations.readOnlyHint).toBe(true);
  });
  it("runs a tool, and turns a crash into an error answer instead of failing", async () => {
    const a = await answer({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "find", arguments: { q: "smith" } } }, INFO, TOOLS, call);
    expect(a?.result).toEqual({ content: [{ type: "text", text: "find:smith" }], isError: false });
    const b = await answer({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "find", arguments: { boom: true } } }, INFO, TOOLS, call);
    expect((b?.result as { isError: boolean }).isError).toBe(true);
    const c = await answer({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "delete_everything" } }, INFO, TOOLS, call);
    expect(c?.error?.code).toBe(-32602);
  });
  it("sends nothing back for notifications and refuses unknown methods", async () => {
    expect(await answer({ jsonrpc: "2.0", method: "notifications/initialized" }, INFO, TOOLS, call)).toBeNull();
    expect((await answer({ jsonrpc: "2.0", id: 5, method: "resources/list" }, INFO, TOOLS, call))?.error?.code).toBe(-32601);
    expect((await answer({ id: 5, method: "ping" }, INFO, TOOLS, call))?.error?.code).toBe(-32600);
    expect(await answerBody([{ jsonrpc: "2.0", method: "notifications/initialized" }], INFO, TOOLS, call)).toBeNull();
    expect(await answerBody([{ jsonrpc: "2.0", id: 1, method: "ping" }], INFO, TOOLS, call)).toEqual([{ jsonrpc: "2.0", id: 1, result: {} }]);
  });
});

describe("CC-a Claude connector: only Claude may be allowed on the consent page", () => {
  it("accepts Claude's callback and a program on the person's own computer", () => {
    expect(isClaudeRedirect("https://claude.ai/api/mcp/auth_callback")).toBe(true);
    expect(isClaudeRedirect("https://claude.com/api/mcp/auth_callback")).toBe(true);
    expect(isClaudeRedirect("http://localhost:3118/callback")).toBe(true);
  });
  it("refuses look-alikes", () => {
    expect(isClaudeRedirect("https://claude.ai.evil.com/api/mcp/auth_callback")).toBe(false);
    expect(isClaudeRedirect("https://evil.com/api/mcp/auth_callback")).toBe(false);
    expect(isClaudeRedirect("https://claude.ai/other")).toBe(false);
    expect(isClaudeRedirect("http://claude.ai/api/mcp/auth_callback")).toBe(false);
    expect(isClaudeRedirect("not a url")).toBe(false);
  });
});

// CC-b: every record type.
import { dateField, fieldText } from "@/lib/mcp/format";
import { getTable } from "@/registry";
import type { FieldDef } from "@/registry/types";

describe("CC-b record look-ups", () => {
  const f = (over: Partial<FieldDef>): FieldDef => ({ name: "x", label: "X", type: "text", legacy: { column: "", fieldId: 0 }, ...over });
  it("never reads out a protected field", () => {
    expect(fieldText(f({ sensitive: true }), "hunter2")).not.toContain("hunter2");
    expect(fieldText(f({ sensitive: true, shownInClear: true }), "hunter2")).not.toContain("hunter2");
    expect(fieldText(f({ type: "ssn" }), "123-45-6789")).not.toContain("123");
  });
  it("says nothing for empty values", () => {
    for (const v of [null, undefined, "", false, []]) expect(fieldText(f({}), v)).toBe("");
  });
  it("writes values the way the screens do", () => {
    expect(fieldText(f({ type: "date" }), "2026-09-22")).toBe("9/22/2026");
    expect(fieldText(f({ type: "money" }), 1250)).toBe("$1,250.00");
    expect(fieldText(f({ type: "select", options: [{ label: "Developer / Builder", value: "Developer Builder" }] }), "Developer Builder")).toBe("Developer / Builder");
    expect(fieldText(f({ type: "lookup" }), [3, 4], { "3": "Ana", "4": "Bo" })).toBe("Ana, Bo");
    expect(fieldText(f({ type: "richtext" }), "<p>One</p><p>Two &amp; three</p>")).toBe("One\nTwo & three");
  });
  it("dates reports by their own date and visits by their start", () => {
    expect(dateField(getTable("job_reports")).column).toBe("date");
    expect(dateField(getTable("visits")).column).toBe("starts_at");
    expect(dateField(getTable("contacts")).column).toBe("created_at");
  });
});
