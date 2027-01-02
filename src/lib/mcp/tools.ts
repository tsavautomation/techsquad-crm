import "server-only";
import { projectLabel, searchedId } from "@/lib/projects/label";
import { matchLine, orFilters, searchColumns, searchWords, selectColumns } from "@/lib/search/query";
import { FACT_CATEGORIES } from "@/lib/ai/facts-engine";
import { formatDate } from "@/lib/dates";
import { adminDb, hasAdminKey } from "@/lib/supabase/admin";
import { loadSystemItems } from "@/lib/systems/data";
import { SYSTEM_CATEGORIES, SYSTEM_LABEL, type SystemItem } from "@/lib/systems/engine";
import { getTable } from "@/registry";
import type { ConnectorUser } from "./auth";
import type { ServerInfo, ToolDef, ToolResult } from "./protocol";
import { getRecord, listRecords, RECORD_TOOLS, searchCrm } from "./records";

// CC-a Claude connector: what Claude may look up. Three tools, all read-only, all run as the signed-in person.
// Answers are short plain text on purpose: every word comes out of that person's Claude usage, and on a job site
// the answer is read aloud.

export const SERVER_INFO: ServerInfo = {
  name: "techsquad-crm",
  title: "Tech Squad CRM",
  version: "1.0.0",
  instructions:
    "Look-ups in the Tech Squad CRM, often for technicians on a job site. Jobs: find one with find_projects (client name, place, address or project number), then read its equipment, IP addresses and logins with get_system_details. For what was installed, changed or found on site over time, read get_site_history (facts collected from all of the job's reports). Passwords are not in those lists: read one with reveal_password, only when the person asks for it, and say it once without repeating it afterwards. Everything else (job reports, visits, tasks, contacts, organizations, products, stock, transactions, documents…): search_crm finds records by words, list_records lists one record type by job, person or dates (e.g. a technician's reports this week), and get_record reads one record in full. If several records match, ask which one. Answer briefly; this is often read aloud.",
};

export const TOOLS: ToolDef[] = [
  {
    name: "find_projects",
    title: "Find a job",
    description: "Find jobs (projects) in the CRM by client name, building, address or project number. Returns up to 8 matches with their project number, which the other tools need.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Words to look for, e.g. 'John Smith', 'Regalia 10' or '1195'." } }, required: ["query"], additionalProperties: false },
    readOnly: true,
  },
  {
    name: "get_system_details",
    title: "Read a job's system details",
    description:
      "The System Credentials and Details of one job: equipment, IP addresses, ports, user names, by system (network, audio, cameras, control…). Passwords are left out; each line says whether one is on file. Give `search` (e.g. 'sonos', 'wifi', 'router') to get only the matching lines, which is faster.",
    inputSchema: {
      type: "object",
      properties: {
        project: { type: "number", description: "The project number from find_projects." },
        search: { type: "string", description: "Optional words; only lines that hold all of them are returned." },
        system: { type: "string", enum: [...SYSTEM_CATEGORIES], description: "Optional: only this system." },
      },
      required: ["project"],
      additionalProperties: false,
    },
    readOnly: true,
  },
  {
    name: "reveal_password",
    title: "Read one password",
    description: "The password and the notes of one line of a job's system details (the item number from get_system_details). Each use is written to the job's History with the person's name.",
    inputSchema: { type: "object", properties: { item: { type: "number", description: "The item number shown in brackets by get_system_details." } }, required: ["item"], additionalProperties: false },
    readOnly: true,
  },
  {
    name: "get_site_history",
    title: "Read what the reports say about a job",
    description:
      "The facts the CRM has collected from all the Job Reports of one job (its Site history): devices and where they are, network set-up, settings that were changed, outlets, access, client preferences. Far more detail than get_system_details on jobs with many reports. Give `search` (e.g. 'sonos', 'gym', 'vlan', 'keypad') and/or `category` to narrow it. Protected values (passwords) are left out.",
    inputSchema: {
      type: "object",
      properties: {
        project: { type: "number", description: "The project number from find_projects." },
        search: { type: "string", description: "Optional words; only facts that hold all of them are returned." },
        category: { type: "string", enum: [...FACT_CATEGORIES], description: "Optional: only this kind of fact." },
      },
      required: ["project"],
      additionalProperties: false,
    },
    readOnly: true,
  },
  ...RECORD_TOOLS,
];

const LIST_LIMIT = 40;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : /^\d{1,15}$/.test(text(v)) ? Number(text(v)) : null);

async function findProjects(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const q = text(args.query);
  const words = searchWords(q);
  if (!words.length) return { text: "Say what to look for: a client name, a place or a project number.", isError: true };
  const table = getTable("projects");
  const cols = searchColumns(table);
  const id = searchedId(q);
  let query = user.db.from("projects").select(selectColumns(table, cols)).is("deleted_at", null);
  if (id !== null) query = query.eq("id", id);
  else for (const f of orFilters(cols, words)) query = query.or(f);
  const { data, error } = await query.order("archived_at", { ascending: true, nullsFirst: true }).order("updated_at", { ascending: false }).limit(8);
  if (error) return { text: `The CRM could not search: ${error.message}`, isError: true };
  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  if (!rows.length) return { text: `No job found for "${q}". Try fewer words, the building name or the project number.` };
  return {
    text: rows
      .map((r) => {
        const line = matchLine(r, cols, words);
        return `${projectLabel(r.title as string | null, r.id as number)}${r.archived_at ? " [archived]" : ""}${line ? ` | ${line}` : ""}`;
      })
      .join("\n"),
  };
}

const itemLine = (i: SystemItem) =>
  [
    `[${i.id}] ${[i.brand, i.label].filter(Boolean).join(" ")}`,
    i.address ? `address ${i.address}${i.port ? ` port ${i.port}` : ""}` : i.port ? `port ${i.port}` : "",
    i.username ? `user ${i.username}` : "",
    i.secret ? "password on file" : "",
    i.notes ? "has notes" : "",
  ]
    .filter(Boolean)
    .join(" | ");

async function projectTitle(user: ConnectorUser, id: number): Promise<string | null> {
  const { data } = await user.db.from("projects").select("id, title").eq("id", id).is("deleted_at", null).maybeSingle();
  const p = data as { id: number; title: string | null } | null;
  return p ? projectLabel(p.title, p.id) : null;
}

async function systemDetails(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const id = num(args.project);
  if (id === null) return { text: "Give the project number from find_projects.", isError: true };
  const title = await projectTitle(user, id);
  if (!title) return { text: `Project ${id} does not exist or this login cannot see it.`, isError: true };
  const all = await loadSystemItems(user.db, id);
  if (!all) return { text: "The system details could not be read.", isError: true };
  if (!all.length) return { text: `${title} has no system details in rows yet. Open the job in the CRM to see its older text.` };
  const words = searchWords(text(args.search)).map((w) => w.toLowerCase());
  const system = SYSTEM_CATEGORIES.find((c) => c === args.system);
  const hay = (i: SystemItem) => [SYSTEM_LABEL[i.category], i.category, i.brand, i.label, i.address, i.username].filter(Boolean).join(" ").toLowerCase();
  const rows = all.filter((i) => (!system || i.category === system) && words.every((w) => hay(i).includes(w)));
  if (!rows.length) {
    const systems = SYSTEM_CATEGORIES.filter((c) => all.some((i) => i.category === c)).map((c) => `${SYSTEM_LABEL[c]} (${all.filter((i) => i.category === c).length})`);
    return { text: `${title}: nothing matches. This job has: ${systems.join(", ")}.` };
  }
  const shown = rows.slice(0, LIST_LIMIT);
  const out: string[] = [title];
  for (const c of SYSTEM_CATEGORIES) {
    const part = shown.filter((i) => i.category === c);
    if (part.length) out.push(`${SYSTEM_LABEL[c]}:`, ...part.map((i) => `- ${itemLine(i)}`));
  }
  if (rows.length > shown.length) out.push(`${rows.length - shown.length} more lines not shown: narrow it with search or system.`);
  return { text: out.join("\n") };
}

async function revealPassword(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const id = num(args.item);
  if (id === null) return { text: "Give the item number from get_system_details.", isError: true };
  if (!hasAdminKey()) return { text: "The server cannot record this reading, so the password is not given.", isError: true };
  // Read as the person: a line of a job they cannot see is not found.
  const { data } = await user.db.from("project_system_items").select("project_id").eq("id", id).is("deleted_at", null).maybeSingle();
  const projectId = (data as { project_id: number } | null)?.project_id;
  const item = projectId ? (await loadSystemItems(user.db, projectId))?.find((i) => i.id === id) : null;
  if (!projectId || !item) return { text: `Item ${id} does not exist or this login cannot see it.`, isError: true };
  const what = `${SYSTEM_LABEL[item.category]} › ${[item.brand, item.label].filter(Boolean).join(" ")}`;
  if (!item.secret && !item.notes) return { text: `${what}: no password and no notes on file.` };
  // The reading is written first: no line in the History, no password.
  const { error } = await adminDb().from("audit_log").insert({ table_name: "projects", record_id: projectId, action: "update", actor: user.id, changes: { system_details: [null, `Password read through Claude: ${what}`] } });
  if (error) return { text: "The reading could not be recorded, so the password is not given.", isError: true };
  return { text: [what, item.username ? `user: ${item.username}` : "", item.secret ? `password: ${item.secret}` : "password: none on file", item.notes ? `notes: ${item.notes}` : ""].filter(Boolean).join("\n") };
}

async function siteHistory(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const id = num(args.project);
  if (id === null) return { text: "Give the project number from find_projects.", isError: true };
  const title = await projectTitle(user, id);
  if (!title) return { text: `Project ${id} does not exist or this login cannot see it.`, isError: true };
  // Read as the person; only what still holds (a later report can replace an older fact).
  const { data, error } = await user.db
    .from("project_report_facts")
    .select("report_date, category, label, value, sensitive")
    .eq("project_id", id)
    .is("superseded_at", null)
    .order("report_date", { ascending: false, nullsFirst: false })
    .limit(1000);
  if (error) return { text: `The site history could not be read: ${error.message}`, isError: true };
  const all = (data ?? []) as { report_date: string | null; category: string; label: string; value: string; sensitive: boolean }[];
  if (!all.length) return { text: `${title}: nothing has been collected from its reports yet.` };
  const words = searchWords(text(args.search)).map((w) => w.toLowerCase());
  const category = FACT_CATEGORIES.find((c) => c === args.category);
  // A protected value is never searched or sent: it is stored encrypted and stays that way here.
  const rows = all.filter((f) => (!category || f.category === category) && words.every((w) => `${f.category} ${f.label} ${f.sensitive ? "" : f.value}`.toLowerCase().includes(w)));
  const counts = FACT_CATEGORIES.filter((c) => all.some((f) => f.category === c)).map((c) => `${c} (${all.filter((f) => f.category === c).length})`);
  if (!rows.length) return { text: `${title}: nothing matches. Its site history has: ${counts.join(", ")}.` };
  const shown = rows.slice(0, LIST_LIMIT);
  const line = (f: (typeof all)[number]) => {
    const value = f.sensitive ? "protected (open the CRM to see it)" : f.value.replace(/\s+/g, " ").trim();
    return `- ${f.report_date ? formatDate(f.report_date) : "no date"} ${f.category} | ${f.label}: ${value.length > 300 ? `${value.slice(0, 300)}…` : value}`;
  };
  return {
    text: [`${title}, from its reports, newest first:`, ...shown.map(line), rows.length > shown.length ? `${rows.length - shown.length} more not shown (${counts.join(", ")}): narrow it with search or category.` : ""].filter(Boolean).join("\n"),
  };
}

export function callTool(user: ConnectorUser, name: string, args: Record<string, unknown>): Promise<ToolResult> {
  if (name === "find_projects") return findProjects(user, args);
  if (name === "get_system_details") return systemDetails(user, args);
  if (name === "reveal_password") return revealPassword(user, args);
  if (name === "get_site_history") return siteHistory(user, args);
  if (name === "search_crm") return searchCrm(user, args);
  if (name === "list_records") return listRecords(user, args);
  if (name === "get_record") return getRecord(user, args);
  return Promise.resolve({ text: `Unknown tool ${name}.`, isError: true });
}
