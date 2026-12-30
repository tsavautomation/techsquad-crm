/**
 * WA-c: re-judge the WhatsApp cards that are on the board with the WA-a rules (Fred's OK 2026-12-21).
 * Two steps, so the AI is paid once and nothing is written before the result was looked at:
 *
 *   judge  (default): reads every card on the board (not the ones with unread messages) from scratch and writes
 *          what would change to a file. Calls the AI (claude-haiku-5-5, about $0.0003 a card). Writes no data.
 *   apply: writes a judged file to the cards. A card that got a message or was moved by a person since is skipped.
 *
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/wa-rejudge.ts --out docs/wa-rejudge.json [--limit 20]
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/wa-rejudge.ts --apply docs/wa-rejudge.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { adminDb } from "@/lib/supabase/admin";
import { applyJudgement, judgeFresh, type Judgement } from "@/lib/whatsapp/triage";
import { BOARD_STATUSES } from "@/lib/whatsapp/triage-engine";

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};

const tally = (rows: Judgement[]) => {
  const out = new Map<string, number>();
  for (const j of rows) {
    const k = `${j.before} -> ${j.after} (${j.triage.stage}, ${j.triage.priority})`;
    out.set(k, (out.get(k) ?? 0) + 1);
  }
  return [...out].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${String(n).padStart(4)}  ${k}`).join("\n");
};

async function main() {
  const db = adminDb();
  const from = arg("--apply");
  if (from) {
    const rows = JSON.parse(readFileSync(from, "utf8")).judged as Judgement[];
    let applied = 0, skipped = 0;
    const failed: { id: number; message: string }[] = [];
    for (const j of rows) {
      const r = await applyJudgement(db, j).catch((e) => ({ error: String(e) }));
      if (r === "applied") applied += 1;
      else if (r === "skipped") skipped += 1;
      else failed.push({ id: j.id, message: r.error });
    }
    console.log(`${applied} cards written, ${skipped} skipped (changed since the judgement), ${failed.length} failed`);
    if (failed.length) {
      console.log("\nFailed (nothing written for these; run --apply again once the cause is fixed):\n" + failed.slice(0, 20).map((f) => `  ${f.id}: ${f.message.slice(0, 160)}`).join("\n"));
      process.exitCode = 1;
    }
    return;
  }

  const out = arg("--out") ?? "docs/wa-rejudge.json";
  const limit = Number(arg("--limit") ?? 100000);
  // PostgREST hands back at most 1000 rows a call: page with order + range.
  const ids: number[] = [];
  for (let at = 0; ; at += 1000) {
    const { data, error } = await db.from("wa_conversations").select("id").in("status", [...BOARD_STATUSES]).eq("ai_pending", false).order("id").range(at, at + 999);
    if (error) throw new Error(error.message);
    ids.push(...((data ?? []) as { id: number }[]).map((r) => r.id));
    if ((data ?? []).length < 1000) break;
  }
  const todo = ids.slice(0, limit);
  console.log(`${todo.length} cards to judge (of ${ids.length} on the board)`);

  const judged: Judgement[] = [];
  const failed: { id: number; message: string }[] = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const id = todo[next++];
      const r = await judgeFresh(db, id).catch((e) => ({ ok: false as const, message: String(e) }));
      if (r.ok) judged.push(r.judgement);
      else failed.push({ id, message: r.message });
      if ((judged.length + failed.length) % 25 === 0) console.log(`  ${judged.length + failed.length} / ${todo.length}`);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  judged.sort((a, b) => a.id - b.id);
  writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), judged, failed }, null, 1));
  console.log(`\n${judged.length} judged, ${failed.length} failed. Written to ${out}\n`);
  console.log(tally(judged));
  if (failed.length) console.log("\nFailed:\n" + failed.slice(0, 10).map((f) => `  ${f.id}: ${f.message.slice(0, 160)}`).join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
