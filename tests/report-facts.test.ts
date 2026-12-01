import { describe, expect, it } from "vitest";
import { chunkReports, cleanFacts, factKey, factsPrompt, parseFactsAnswer, reportText, type ExistingFact, type ReportInput } from "@/lib/ai/facts-engine";

// RO-a Report overview: the pure part, from Claude's answer to the rows that are stored.

const reports: ReportInput[] = [
  { id: 10, date: "2025-11-12", text: "Instalados o Wattbox e Apple TV no Media Room." },
  { id: 11, date: "2025-11-18", text: "Criado dns para a casa. Router admin: admin / 1234." },
];
const existing: ExistingFact[] = [{ id: 1, category: "network", label: "Router", value: "Araknis AN-310, in the rack" }];

describe("parseFactsAnswer", () => {
  it("reads plain JSON and JSON in a code fence, and fills the defaults", () => {
    expect(parseFactsAnswer('{"facts":[{"category":"outlet","label":"WattBox Media Room outlet 1","value":"Apple TV"}]}')).toEqual({
      facts: [{ category: "outlet", label: "WattBox Media Room outlet 1", value: "Apple TV", sensitive: false, report_id: null, replaces: [] }],
    });
    expect(parseFactsAnswer('```json\n{"facts":[]}\n```')).toEqual({ facts: [] });
    expect(parseFactsAnswer("Here you go: {\"facts\": []} thanks")).toEqual({ facts: [] });
  });
  it("tolerates an unknown category and refuses what is not the shape", () => {
    expect(parseFactsAnswer('{"facts":[{"category":"banana","label":"x","value":"y"}]}')?.facts[0].category).toBe("other");
    expect(parseFactsAnswer("no json here")).toBeNull();
    expect(parseFactsAnswer('{"facts":[{"label":"","value":"y"}]}')).toBeNull();
  });
});

describe("cleanFacts", () => {
  it("attributes facts to a report of the batch, falling back to the last one", () => {
    const out = cleanFacts({ facts: [
      { category: "outlet", label: "WattBox Media Room outlet 1", value: "Apple TV", sensitive: false, report_id: 10, replaces: [] },
      { category: "config", label: "DNS", value: "Created for the house", sensitive: false, report_id: 999, replaces: [] },
      { category: "config", label: "Scenes", value: "Morning, Goodbye", sensitive: false, report_id: null, replaces: [] },
    ] }, reports, existing);
    expect(out.map((f) => f.report_id)).toEqual([10, 11, 11]);
  });
  it("marks credentials and codes sensitive whatever Claude said", () => {
    const out = cleanFacts({ facts: [
      { category: "credential", label: "Router admin", value: "admin / 1234", sensitive: false, report_id: 11, replaces: [] },
      { category: "access", label: "Gate code", value: "4321#", sensitive: false, report_id: 11, replaces: [] },
      { category: "access", label: "Parking", value: "Visitor spots by the pool", sensitive: false, report_id: 11, replaces: [] },
    ] }, reports, existing);
    expect(out.map((f) => f.sensitive)).toEqual([true, true, false]);
  });
  it("drops repeats of existing facts and within the answer, and keeps only real ids in replaces", () => {
    const out = cleanFacts({ facts: [
      { category: "network", label: "router", value: "Araknis AN-310 in the rack.", sensitive: false, report_id: 10, replaces: [] },
      { category: "device", label: "Media Room TV", value: '75" Sony', sensitive: false, report_id: 10, replaces: [] },
      { category: "device", label: "Media Room TV", value: '75" Sony', sensitive: false, report_id: 11, replaces: [] },
      { category: "network", label: "Router", value: "Araknis AN-510 (swapped)", sensitive: false, report_id: 11, replaces: [1, 1, 77] },
    ] }, reports, existing);
    expect(out).toHaveLength(2);
    expect(out[1].replaces).toEqual([1]);
  });
  it("gives nothing when there is no report to attribute to", () => {
    expect(cleanFacts({ facts: [{ category: "other", label: "a", value: "b", sensitive: false, report_id: null, replaces: [] }] }, [], [])).toEqual([]);
  });
});

describe("factKey", () => {
  it("ignores case, spaces and punctuation", () => {
    expect(factKey({ category: "network", label: "Router", value: "Araknis AN-310, in the rack" })).toBe(factKey({ category: "network", label: "router", value: "araknis an 310 in the rack." }));
    expect(factKey({ category: "network", label: "Router", value: "x" })).not.toBe(factKey({ category: "device", label: "Router", value: "x" }));
  });
});

describe("chunkReports", () => {
  it("splits by count and by size, keeping the order", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ id: i, text: "x".repeat(100) }));
    const chunks = chunkReports(many, 12, 24_000);
    expect(chunks.map((c) => c.length)).toEqual([12, 12, 6]);
    const big = [{ id: 1, text: "a".repeat(20_000) }, { id: 2, text: "b".repeat(20_000) }, { id: 3, text: "c" }];
    expect(chunkReports(big, 12, 24_000).map((c) => c.map((r) => r.id))).toEqual([[1], [2, 3]]);
    expect(chunkReports([])).toEqual([]);
  });
});

describe("prompt text", () => {
  it("folds the extra fields into the report text and sends the existing facts", () => {
    expect(reportText({ report: "Done.", logins: "admin / 1", access_info: null, parking: "Garage P2", problems: "" })).toBe("Done.\nLogin and passwords: admin / 1\nParking: Garage P2");
    const p = JSON.parse(factsPrompt(reports, existing));
    expect(p.reports[1]).toEqual({ id: 11, date: "2025-11-18", text: reports[1].text });
    expect(p.existing).toEqual([{ id: 1, category: "network", label: "Router", value: "Araknis AN-310, in the rack" }]);
  });
});
