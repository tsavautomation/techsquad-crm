import "server-only";
import { readableTable } from "@/lib/auth/office";
import { formatDate, formatDateTime, fromDateTimeLocalET } from "@/lib/dates";
import { projectLabel, searchedId } from "@/lib/projects/label";
import { displayNames, joinTable, loadJoins } from "@/lib/records/relations";
import { isMultiLookup, isRowField, isUpload } from "@/lib/records/values";
import { matchLine, orFilters, searchColumns, searchWords, selectColumns } from "@/lib/search/query";
import { getTable, REGISTRY } from "@/registry";
import { canOpen, fieldsFor } from "@/registry/permissions";
import type { FieldDef, TableDef } from "@/registry/types";
import type { ConnectorUser } from "./auth";
import { dateField, fieldText } from "./format";
import type { ToolDef, ToolResult } from "./protocol";

// CC-b Claude connector: every record type of the CRM, read-only. Three tools: search by words, list by job /
// person / dates, and read one record. All run as the signed-in person (row-level rules), only on the record types
// that person may open, without the fields they may not see. Sensitive fields are never sent: only "on file".

const TYPE_NAMES = REGISTRY.map((t) => t.name);
const TYPE_LIST = REGISTRY.map((t) => `${t.name} = ${t.label}`).join("; ");
const typeProp = { type: "string", enum: TYPE_NAMES, description: `The record type. ${TYPE_LIST}.` };

export const RECORD_TOOLS: ToolDef[] = [
  {
    name: "search_crm",
    title: "Search the whole CRM",
    description:
      "Search every record type of the CRM by words (names, titles, text, emails, phones, addresses): contacts, organizations, job reports, visits, tasks, products, stock, transactions, documents and the rest. Every word must match. Give `type` to search one record type only. Each hit shows its type and number for get_record. To find records by job, person or date (e.g. a technician's reports last week), use list_records instead.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Words to look for." }, type: typeProp }, required: ["query"], additionalProperties: false },
    readOnly: true,
  },
  {
    name: "list_records",
    title: "List records by job, person or date",
    description:
      "List records of one type, newest first, narrowed by job (project number), by person (an employee's name, e.g. the technician on a report or visit), by dates, and/or by words. Use it for questions like 'the last report on job 1195', 'Hugo's reports this week', 'visits tomorrow', 'open tasks for this job'. Each line shows the record number for get_record.",
    inputSchema: {
      type: "object",
      properties: {
        type: typeProp,
        project: { type: "number", description: "Only records of this job (project number from find_projects)." },
        person: { type: "string", description: "Only records linked to this employee (part of the name is enough)." },
        from: { type: "string", description: "First day, YYYY-MM-DD (Eastern time)." },
        to: { type: "string", description: "Last day, YYYY-MM-DD (Eastern time)." },
        query: { type: "string", description: "Optional words that must appear in the record." },
        limit: { type: "number", description: "How many to return (default 10, at most 25)." },
      },
      required: ["type"],
      additionalProperties: false,
    },
    readOnly: true,
  },
  {
    name: "get_record",
    title: "Read one record",
    description: "Everything filled in on one record (e.g. a whole job report): every field with its label, linked records by name, and the names of attached files. Passwords and other protected fields are left out. Photos and files themselves cannot be sent; open the CRM for those.",
    inputSchema: { type: "object", properties: { type: typeProp, id: { type: "number", description: "The record number." } }, required: ["type", "id"], additionalProperties: false },
    readOnly: true,
  },
];

type Row = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : /^\d{1,15}$/.test(text(v)) ? Number(text(v)) : null);
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const oneLine = (s: string, max: number) => {
  const flat = s.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
};

/** The record types this person may open, each without the fields they may not see. */
function openTables(user: ConnectorUser): TableDef[] {
  return REGISTRY.filter((t) => user.isSysadmin || canOpen(user.permissions, t, getTable)).map((t) => fieldsFor(t, user.permissions, user.isSysadmin));
}

function tableFor(user: ConnectorUser, name: unknown): TableDef | string {
  const t = REGISTRY.find((r) => r.name === name);
  if (!t) return `Unknown record type. Use one of: ${TYPE_NAMES.join(", ")}.`;
  return openTables(user).find((o) => o.name === t.name) ?? `This login may not open ${t.label}.`;
}

const hitTitle = (t: TableDef, r: Row) => (t.name === "projects" ? projectLabel(r.title as string | null, Number(r.id)) : text(r.title) || `${t.itemLabel} ${r.id}`);
const hitLine = (t: TableDef, r: Row, extra?: string) => `[${t.name} ${r.id}] ${oneLine(hitTitle(t, r), 120)}${r.archived_at ? " [archived]" : ""}${extra ? ` | ${extra}` : ""}`;

export async function searchCrm(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const q = text(args.query);
  const words = searchWords(q);
  if (!words.length || words.join("").length < 2) return { text: "Say what to look for.", isError: true };
  let tables = openTables(user);
  if (args.type !== undefined) {
    const one = tableFor(user, args.type);
    if (typeof one === "string") return { text: one, isError: true };
    tables = [one];
  }
  const per = tables.length === 1 ? 20 : 5;
  const id = tables.length === 1 ? searchedId(q) : null;
  const groups = await Promise.all(
    tables.map(async (t) => {
      const cols = searchColumns(t);
      let query = user.db.from(t.name).select(selectColumns(t, cols)).is("deleted_at", null);
      if (id !== null) query = query.eq("id", id);
      else for (const f of orFilters(cols, words)) query = query.or(f);
      const { data, error } = await query.order("archived_at", { ascending: false, nullsFirst: true }).order("updated_at", { ascending: false }).limit(per);
      if (error || !data?.length) return null;
      const rows = data as unknown as Row[];
      return [`${t.label}:`, ...rows.map((r) => `- ${hitLine(t, r, matchLine(r, cols, words))}`)].join("\n");
    }),
  );
  const found = groups.filter((g): g is string => g !== null);
  if (!found.length) return { text: `Nothing found for "${q}". Try fewer words, or list_records to look by job, person or date.` };
  return { text: found.join("\n") };
}

/** The fields that tie a record to people (technician, team…), not the "who could do it next time" kind. */
function personFields(t: TableDef): FieldDef[] {
  return t.fields.filter((f) => f.type === "lookup" && f.lookup?.table === "employees" && !f.startsHidden);
}

export async function listRecords(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const t = tableFor(user, args.type);
  if (typeof t === "string") return { text: t, isError: true };
  const limit = Math.min(Math.max(num(args.limit) ?? 10, 1), 25);
  const when = dateField(t);
  const cols = searchColumns(t);
  const notes: string[] = [];
  let select = `${selectColumns(t, cols)},created_at${when.column === "created_at" ? "" : `,${when.column}`}`;

  // By person: resolve the name first, then match every field that names people on this record type.
  let personFilter: ((q: ReturnType<typeof base>) => ReturnType<typeof base>) | null = null;
  const base = (sel: string) => user.db.from(t.name).select(sel).is("deleted_at", null);
  const person = text(args.person);
  if (person) {
    const fields = personFields(t);
    if (!fields.length) return { text: `${t.label} are not linked to employees, so they cannot be listed by person.`, isError: true };
    let eq = user.db.from(readableTable("employees")).select("id,title");
    for (const w of searchWords(person)) eq = eq.ilike("title", `%${w}%`);
    const { data } = await eq.limit(6);
    const found = (data ?? []) as { id: number; title: string | null }[];
    if (!found.length) return { text: `No employee found for "${person}".` };
    if (found.length > 1) notes.push(`Several employees match "${person}": ${found.map((e) => e.title).join(", ")}. All are included.`);
    else notes.push(`Person: ${found[0].title}.`);
    const ids = found.map((e) => e.id);
    const many = fields.filter((f) => f.multiple);
    const single = fields.filter((f) => !f.multiple);
    if (many.length === 1 && !single.length) {
      // Only a team: an exact match through the team rows.
      const join = joinTable(t, many[0]);
      select += `,${join}!inner(target_id)`;
      personFilter = (q) => q.in(`${join}.target_id`, ids);
    } else {
      // Named in several places (e.g. a visit's technician and its "also going"): the single fields, or the newest team rows.
      const viaTeam = new Set<number>();
      for (const f of many) {
        const { data: rows } = await user.db.from(joinTable(t, f)).select("record_id").in("target_id", ids).order("record_id", { ascending: false }).limit(400);
        for (const r of (rows ?? []) as { record_id: number }[]) viaTeam.add(r.record_id);
      }
      const parts = [...single.map((f) => `${f.name}.in.(${ids.join(",")})`), ...(viaTeam.size ? [`id.in.(${[...viaTeam].slice(0, 400).join(",")})`] : [])];
      if (!parts.length) return { text: [...notes, `No ${t.label} match.`].join("\n") };
      personFilter = (q) => q.or(parts.join(","));
    }
  }

  let query = base(select);
  if (personFilter) query = personFilter(query);

  const project = num(args.project);
  if (args.project !== undefined) {
    if (project === null) return { text: "Give the project number.", isError: true };
    if (t.name === "projects") query = query.eq("id", project);
    else {
      const pf = t.fields.find((f) => f.name === "project_id") ?? t.fields.find((f) => f.type === "lookup" && !f.multiple && f.lookup?.table === "projects");
      if (!pf) return { text: `${t.label} are not linked to a job, so they cannot be listed by project.`, isError: true };
      query = query.eq(pf.name, project);
    }
  }

  const from = text(args.from);
  const to = text(args.to);
  if ((from && !isDay(from)) || (to && !isDay(to))) return { text: "Dates must be written YYYY-MM-DD.", isError: true };
  if (from) query = query.gte(when.column, when.time ? fromDateTimeLocalET(`${from}T00:00`) : from);
  if (to) query = when.time ? query.lt(when.column, new Date(new Date(fromDateTimeLocalET(`${to}T23:59`)).getTime() + 60_000).toISOString()) : query.lte(when.column, to);

  const words = searchWords(text(args.query));
  for (const f of orFilters(cols, words)) query = query.or(f);

  const { data, error } = await query.order(when.column, { ascending: false, nullsFirst: false }).order("id", { ascending: false }).limit(limit + 1);
  if (error) return { text: `The CRM could not list ${t.label}: ${error.message}`, isError: true };
  const rows = (data ?? []) as unknown as Row[];
  if (!rows.length) return { text: [...notes, `No ${t.label} match.`].join("\n") };
  const shown = rows.slice(0, limit);
  const day = (r: Row) => {
    const v = text(r[when.column]) || text(r.created_at);
    return v ? (when.time ? formatDateTime(v) : formatDate(v)) : "";
  };
  return {
    text: [...notes, `${t.label}, newest first:`, ...shown.map((r) => `- ${hitLine(t, r, [day(r), matchLine(r, cols, words)].filter(Boolean).join(" | "))}`), rows.length > limit ? "There are more: narrow it with dates, a job or words." : ""].filter(Boolean).join("\n"),
  };
}

const RECORD_MAX = 14000;

export async function getRecord(user: ConnectorUser, args: Record<string, unknown>): Promise<ToolResult> {
  const t = tableFor(user, args.type);
  if (typeof t === "string") return { text: t, isError: true };
  const id = num(args.id);
  if (id === null) return { text: "Give the record number.", isError: true };
  const { data, error } = await user.db.from(t.name).select("*").eq("id", id).is("deleted_at", null).maybeSingle();
  if (error) return { text: `The CRM could not read it: ${error.message}`, isError: true };
  const row = data as Row | null;
  if (!row) return { text: `${t.label} ${id} does not exist or this login cannot see it.`, isError: true };

  const values: Row = { ...row, ...(await loadJoins(user.db, t, id)) };
  const uploads = t.fields.filter(isUpload);
  const [labels, files] = await Promise.all([
    displayNames(user.db, t, values),
    uploads.length
      ? user.db.from("attachments").select("field, file_name").eq("table_name", t.name).eq("record_id", id).is("deleted_at", null).limit(200)
      : Promise.resolve({ data: [] as { field: string | null; file_name: string }[] }),
  ]);
  const fileRows = (files.data ?? []) as { field: string | null; file_name: string }[];

  const out: string[] = [`${t.label} ${id}: ${hitTitle(t, row)}${row.archived_at ? " [archived]" : ""}${row.locked ? " [submitted]" : ""}`];
  for (const f of t.fields) {
    if (f.name === "title" || f.type === "computed") continue;
    let line = "";
    if (isUpload(f)) {
      const names = fileRows.filter((r) => r.field === f.name).map((r) => r.file_name);
      if (names.length) line = `${names.length} file${names.length > 1 ? "s" : ""} (${oneLine(names.slice(0, 8).join(", "), 300)}${names.length > 8 ? ", …" : ""})`;
    } else if (isRowField(f) || isMultiLookup(f)) line = fieldText(f, values[f.name], labels[f.name]);
    if (!line) continue;
    if (f.heading) out.push(`-- ${f.heading} --`);
    out.push(`${f.label}: ${line}`);
  }
  out.push(`Entered ${formatDateTime(text(row.created_at))}${row.updated_at && row.updated_at !== row.created_at ? `, last changed ${formatDateTime(text(row.updated_at))}` : ""}.`);
  const all = out.join("\n");
  return { text: all.length > RECORD_MAX ? `${all.slice(0, RECORD_MAX)}\n… (cut: the rest is in the CRM)` : all };
}
