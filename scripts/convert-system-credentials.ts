/**
 * SD-a (Fred 2026-12-29): turn the System Credentials text of projects into rows of System Credentials and
 * Details (project_system_items). Claude sorts the lines; the checks in src/lib/systems/engine.ts throw out any
 * value that is not in the text character for character and keep every line that was not placed as an "Other
 * notes" row. projects.system_credentials is never changed.
 *
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/convert-system-credentials.ts --only 1087,1026
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/convert-system-credentials.ts --limit 5
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/convert-system-credentials.ts --all --apply
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/convert-system-credentials.ts --only 1087 --apply --redo
 *
 * Without --apply nothing is written: it prints counts only (never a value). A project that already has converted
 * rows is left alone unless --redo, which removes its converted rows (never the ones typed by hand) and converts
 * again. Safe to run again after a stop: it carries on with the projects not done yet.
 */
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import { FACTS_MODEL } from "../src/lib/ai/facts-engine";
import { decrypt, encrypt, isEncrypted } from "../src/lib/crypto";
import { chunkLines, CONVERT_SYSTEM, convertPrompt, finishConversion, parseConvertAnswer, sourceLines, SYSTEM_CATEGORIES, type ConvertedItem, type ConvertStats } from "../src/lib/systems/engine";

const arg = (name: string) => {
  const at = process.argv.indexOf(name);
  return at > 0 ? process.argv[at + 1] : undefined;
};
const APPLY = process.argv.includes("--apply");
const REDO = process.argv.includes("--redo");
const ALL = process.argv.includes("--all");
const ONLY = arg("--only")?.split(",").map(Number).filter(Boolean);
const LIMIT = Number(arg("--limit") ?? 0);
if (!ALL && !ONLY?.length && !LIMIT) throw new Error("say which projects: --only 1087,1026 | --limit 5 | --all");

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const ai = new Anthropic();
type Row = { id: number; title: string | null; system_credentials: string };

async function projects(): Promise<Row[]> {
  const out: Row[] = [];
  for (let from = 0; ; from += 500) {
    let q = db.from("projects").select("id, title, system_credentials").not("system_credentials", "is", null).is("deleted_at", null).order("id").range(from, from + 499);
    if (ONLY?.length) q = q.in("id", ONLY);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as Row[]));
    if (!data || data.length < 500) break;
  }
  return out;
}

/** The ids of the projects that already have converted rows (null when the table is not there yet). */
async function converted(): Promise<Set<number> | null> {
  const out = new Set<number>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("project_system_items").select("project_id").neq("source", "manual").neq("source", "report").is("deleted_at", null).order("id").range(from, from + 999);
    if (error) return null;
    for (const r of (data ?? []) as { project_id: number }[]) out.add(r.project_id);
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function convert(text: string): Promise<{ items: ConvertedItem[]; stats: ConvertStats; tokens: { in: number; out: number } }> {
  const lines = sourceLines(text);
  const items: ConvertedItem[] = [];
  const stats: ConvertStats = { lines: 0, placed: 0, skipped: 0, kept_as_note: 0, rejected: 0 };
  const tokens = { in: 0, out: 0 };
  for (const chunk of chunkLines(lines)) {
    if (!chunk.some((l) => !l.marker)) continue;
    // Streamed: a long job's answer runs to many thousands of tokens.
    const res = await ai.messages.stream({ model: FACTS_MODEL, max_tokens: 32000, system: CONVERT_SYSTEM, messages: [{ role: "user", content: convertPrompt(chunk) }] }).finalMessage();
    tokens.in += res.usage.input_tokens;
    tokens.out += res.usage.output_tokens;
    if (res.stop_reason !== "end_turn") throw new Error(`the answer stopped early (${res.stop_reason})`);
    const answer = parseConvertAnswer(res.content.find((b) => b.type === "text")?.text ?? "");
    if (!answer) throw new Error("the answer was not the expected JSON");
    const done = finishConversion(answer, chunk);
    items.push(...done.items);
    for (const k of Object.keys(stats) as (keyof ConvertStats)[]) stats[k] += done.stats[k];
  }
  return { items, stats, tokens };
}

/** Lines that the AI review once appended ("From Job Report of ...") are old text here: "report" stays for rows the review adds itself. */
const sourceOf = (i: ConvertedItem) => (i.source === "report" ? { source: "text" as const, source_note: i.source_note ? `Job Report of ${i.source_note}` : null } : { source: i.source, source_note: i.source_note });

async function main() {
  const have = await converted();
  if (APPLY && !have) throw new Error("project_system_items is not in the database yet: apply the migration first");
  let rows = (await projects()).filter((r) => (isEncrypted(r.system_credentials) ? decrypt(r.system_credentials) : r.system_credentials).trim());
  const skipped = rows.filter((r) => have?.has(r.id) && !REDO).length;
  rows = rows.filter((r) => REDO || !have?.has(r.id));
  // --shard 2/6: one of six runs side by side, each taking the projects whose number falls to it.
  const shard = arg("--shard")?.split("/").map(Number);
  if (shard?.length === 2 && shard[1] > 0) rows = rows.filter((r) => r.id % shard[1] === shard[0] % shard[1]);
  if (LIMIT) rows = rows.slice(0, LIMIT);
  console.log(`${APPLY ? "APPLY" : "DRY RUN (nothing is written)"}: ${rows.length} projects to convert, ${skipped} already converted and left alone, model ${FACTS_MODEL}`);

  const total = { projects: 0, rows: 0, failed: 0, in: 0, out: 0, lines: 0, placed: 0, kept: 0, rejected: 0 };
  for (const r of rows) {
    const text = isEncrypted(r.system_credentials) ? decrypt(r.system_credentials) : r.system_credentials;
    try {
      const { items, stats, tokens } = await convert(text);
      total.in += tokens.in;
      total.out += tokens.out;
      total.lines += stats.lines;
      total.placed += stats.placed;
      total.kept += stats.kept_as_note;
      total.rejected += stats.rejected;
      const per = SYSTEM_CATEGORIES.map((c) => [c, items.filter((i) => i.category === c).length] as const).filter(([, n]) => n).map(([c, n]) => `${c} ${n}`).join(", ");
      console.log(`  #${r.id} ${(r.title ?? "").slice(0, 40)}: ${stats.lines} lines -> ${items.length} rows (${per}); placed ${stats.placed}, left out as empty/title ${stats.skipped}, kept as note ${stats.kept_as_note}, thrown out ${stats.rejected}`);
      if (APPLY) {
        if (REDO) {
          const { error } = await db.from("project_system_items").delete().eq("project_id", r.id).in("source", ["text", "spreadsheet", "ovrc"]);
          if (error) throw new Error(`removing the old rows: ${error.message}`);
        }
        const { data: last } = await db.from("project_system_items").select("position").eq("project_id", r.id).order("position", { ascending: false }).limit(1);
        const start = ((last ?? []) as { position: number }[])[0]?.position ?? 0;
        const payload = items.map((i, k) => ({ project_id: r.id, category: i.category, brand: i.brand, label: i.label, address: i.address, port: i.port, username: i.username, secret: i.secret ? encrypt(i.secret) : null, notes: i.notes ? encrypt(i.notes) : null, ...sourceOf(i), position: start + k + 1 }));
        for (let at = 0; at < payload.length; at += 200) {
          const { error } = await db.from("project_system_items").insert(payload.slice(at, at + 200));
          if (error) throw new Error(`insert: ${error.message}`);
        }
        const { count } = await db.from("project_system_items").select("id", { count: "exact", head: true }).eq("project_id", r.id).in("source", ["text", "spreadsheet", "ovrc"]).is("deleted_at", null);
        if ((count ?? 0) < items.length) throw new Error(`read back ${count} rows, expected ${items.length}`);
      }
      total.projects++;
      total.rows += items.length;
    } catch (e) {
      total.failed++;
      console.log(`  ! #${r.id} ${(r.title ?? "").slice(0, 40)}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  console.log(`\n${APPLY ? "Written" : "Would write"}: ${total.rows} rows on ${total.projects} projects; ${total.failed} failed.`);
  console.log(`Lines ${total.lines}: placed ${total.placed}, kept as a note ${total.kept}; answers thrown out by the checks ${total.rejected}. Tokens in ${total.in}, out ${total.out}.`);
  if (total.failed) process.exitCode = 1;
}
main();
