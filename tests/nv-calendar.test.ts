// NV (Fred 2026-12-21, SPEC §9.1): NV-a the AI review never creates a visit; NV-b "5 h" in the Expected duration.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applyReview, type ReviewInput } from "@/lib/ai/review-apply";
import { formatMinutes } from "@/lib/field-day/day";
import { snapDuration } from "@/lib/google/match";
import { plannedMinutes } from "@/lib/hours/engine";
import { newRecordValues, validate } from "@/lib/records/values";
import { evaluateRules } from "@/lib/rules/evaluate";
import { clock, fromMinutes, lanes, toMinutes } from "@/lib/schedule/dates";
import { getTable } from "@/registry";
import { DURATIONS } from "@/registry/tables/visits";

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));
const SRC = join(process.cwd(), "src");

describe("NV-a: only a person creates a visit", () => {
  it("nothing in the AI code writes to Visits", () => {
    for (const f of files(join(SRC, "lib", "ai"))) {
      const code = readFileSync(f, "utf8");
      expect(code, f).not.toMatch(/from\("visits(_team)?"\)\s*\.(insert|upsert|update|delete)/);
    }
  });

  it("no code gives a visit the status Proposed", () => {
    const setters = files(SRC).filter((f) => !f.endsWith("database.types.ts") && /status:\s*"Proposed"/.test(readFileSync(f, "utf8")));
    expect(setters).toEqual([]);
  });

  const base: ReviewInput = { report: "Installed the rack. Need to come back to finish the drywall side.", result: "Completed", partial_reason: null, missing_items: null, logins: null, date: "2026-12-21", problems: null, materials: null, outcome: null };

  it("a Done report whose text mentions pending work becomes Partial (the return card follows) and proposes no visit", () => {
    const r = applyReview(base, { report: base.report, grammar_changed: false, pending: ["Finish the drywall side"], reason: "Other", credentials: [], return_visit: { needed: true, why: "drywall not ready", days: 3 }, parts: [], site_facts: [], issue_keys: [], problems: [], outcome: null, finished: false });
    expect(r.patch).toMatchObject({ result: "Partial", missing_items: "Finish the drywall side" });
    expect(Object.keys(r).sort()).toEqual(["issueKeys", "notes", "parts", "patch", "projectCredentials", "siteFacts"]);
  });

  it("a Partial report keeps its What's missing and proposes no visit", () => {
    const r = applyReview({ ...base, result: "Partial", partial_reason: "Missing material" }, { report: base.report, grammar_changed: false, pending: ["Finish the drywall side"], reason: "Missing material", credentials: [], return_visit: { needed: true, why: "drywall not ready", days: null }, parts: [], site_facts: [], issue_keys: [], problems: [], outcome: null, finished: false });
    expect(r.patch).toEqual({ missing_items: "Finish the drywall side" });
    expect(r).not.toHaveProperty("returnVisit");
  });

  it("Proposed stays readable on old visits but is not offered; a new visit is Scheduled", () => {
    const status = getTable("visits").fields.find((f) => f.name === "status")!;
    expect(status.default).toBe("Scheduled");
    expect(status.options!.find((o) => o.value === "Proposed")).toMatchObject({ label: "Proposed", retired: true });
    expect(status.options!.filter((o) => !o.retired).map((o) => o.value)).toEqual(["Scheduled", "On the way", "On site", "Done", "Cancelled"]);
  });
});

describe("NV-b: 5 h in the Expected duration", () => {
  const visits = getTable("visits");
  const duration = visits.fields.find((f) => f.name === "duration")!;

  it("sits between 4 h and 6 h with the value 300; the default stays 2 h", () => {
    expect(DURATIONS.map((o) => `${o.label}=${o.value}`)).toEqual(["30 min=30", "45 min=45", "1 h=60", "1 h 30=90", "2 h=120", "3 h=180", "4 h=240", "5 h=300", "6 h=360", "7 h (full day)=420"]);
    expect(duration.options).toBe(DURATIONS);
    expect(duration.default).toBe("120");
    expect(newRecordValues(visits).duration).toBe("120");
  });

  it("is the same list on the Job Report's Time needed (the return card hands it to the new visit)", () => {
    expect(getTable("job_reports").fields.find((f) => f.name === "time_needed")!.options).toBe(DURATIONS);
  });

  it("saves: 300 is accepted, a value outside the list is not", () => {
    const values = { ...newRecordValues(visits), kind: "Visit", project_id: 1, starts_at: "2026-12-22T14:00:00.000Z", technician_id: 1, duration: "300" };
    expect(validate(visits, values, evaluateRules(visits, values)).duration).toBeUndefined();
    const bad = { ...values, duration: "330" };
    expect(validate(visits, bad, evaluateRules(visits, bad)).duration).toBeDefined();
  });

  it("a 5 h visit at 9:00 AM runs to 2:00 PM on the calendar and counts 5 planned hours", () => {
    const start = toMinutes("09:00");
    const end = start + Number("300");
    expect(clock(fromMinutes(end))).toBe("2:00 PM");
    expect(formatMinutes(300)).toBe("5 h");
    expect(plannedMinutes({ duration: "300" })).toBe(300);
    // Day / Week / Team grids: it shares the column with a 1:00 PM visit and not with a 2:00 PM one.
    const out = lanes([
      { id: 1, start, end },
      { id: 2, start: toMinutes("13:00"), end: toMinutes("14:00") },
      { id: 3, start: toMinutes("14:00"), end: toMinutes("15:00") },
    ]);
    expect(out.find((x) => x.id === 1)!.lanes).toBe(2);
    expect(out.find((x) => x.id === 3)!.lanes).toBe(1);
  });

  it("a 5-hour Google Calendar event imports as 5 h", () => {
    expect(snapDuration(300)).toBe("300");
    expect(snapDuration(330)).toBe("300"); // a tie goes to the shorter option
  });
});
