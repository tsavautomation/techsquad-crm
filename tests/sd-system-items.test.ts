// SD-a System Credentials and Details: the pure rules (src/lib/systems/engine.ts).
import { describe, expect, it } from "vitest";
import { brandOf, brandsOf, categoryOf, chunkLines, finishConversion, groupItems, ItemFieldsSchema, itemsWithoutSecrets, parseConvertAnswer, parseCredentialLine, sourceLines } from "@/lib/systems/engine";

describe("which system a name belongs to", () => {
  it("sorts the usual names", () => {
    expect(categoryOf("Crestron Home")).toBe("control");
    expect(categoryOf("Wifi")).toBe("network");
    expect(categoryOf("Cameras")).toBe("cameras");
    expect(categoryOf("Sonos")).toBe("audio");
    expect(categoryOf("OUTLET 3")).toBe("power");
    expect(categoryOf("Ring")).toBe("access");
    expect(categoryOf("Ovrc")).toBe("accounts");
    expect(categoryOf("Lutron QSX")).toBe("lighting");
    expect(categoryOf("Something else")).toBe("other");
  });
  it("finds a brand only as a whole word", () => {
    expect(brandOf("sonos amp living")).toBe("Sonos");
    expect(brandOf("Crestron Home processor")).toBe("Crestron Home");
    expect(brandOf("bringing the cable")).toBeNull();
  });
});

describe("one line of the AI review", () => {
  it("splits a Wi-Fi line into login and password", () => {
    expect(parseCredentialLine("Wifi: Login: Casa 5G / Password: abc 123")).toMatchObject({ category: "network", label: "Wifi", username: "Casa 5G", secret: "abc 123", notes: null });
  });
  it("puts DNS, port and password in their places", () => {
    expect(parseCredentialLine("Crestron Home: Dns: x.mycrestron.com / Port: 50001 / Password: 1234")).toMatchObject({ category: "control", brand: "Crestron Home", address: "x.mycrestron.com", port: "50001", secret: "1234" });
  });
  it("keeps what has no place of its own in the notes", () => {
    expect(parseCredentialLine("Cameras: Type: DVR / Port: 8080 / User: admin")).toMatchObject({ category: "cameras", port: "8080", username: "admin", notes: "Type: DVR" });
  });
  it("keeps a line it cannot read, whole", () => {
    expect(parseCredentialLine("the gate code is on the fridge")).toMatchObject({ label: "Note", notes: "the gate code is on the fridge" });
    expect(parseCredentialLine("   ")).toBeNull();
  });
});

const TEXT = `Crestron Home: Dns: sample.mycrestron.com / Port: 50001 / Password: Pw-1

OvrC notes (copied 12/1/2026 from OvrC customer "Sample" / location):
Router 192.168.2.1 admin

--- Spreadsheet "Sample.xlsx" (O:\\DATA BASE, last saved 8/24/2023; copied 12/29/2026) ---
PROJECT NAME: Sample
WATTBOX RACK
OUTLET 1: Sonos
OUTLET 2:
WIFI PASSWORD: Secret99

From Job Report of 10/5/2026:
Ring: Login: a@b.c / Password: Zz9`;

describe("the old text, line by line", () => {
  const lines = sourceLines(TEXT);
  it("numbers the lines and names where each came from", () => {
    expect(lines.map((l) => l.source)).toEqual(["text", "ovrc", "ovrc", "spreadsheet", "spreadsheet", "spreadsheet", "spreadsheet", "spreadsheet", "spreadsheet", "report", "report"]);
    expect(lines.filter((l) => l.marker).map((l) => l.n)).toEqual([2, 4, 10]);
    expect(lines[5].source_note).toBe("Sample.xlsx, saved 8/24/2023");
    expect(lines[10].source_note).toBe("10/5/2026");
  });
  it("cuts long texts into pieces without losing a line", () => {
    const many = sourceLines(Array.from({ length: 330 }, (_, i) => `OUTLET ${i}: thing ${i}`).join("\n"));
    const chunks = chunkLines(many, 140);
    expect(chunks.length).toBe(3);
    expect(chunks.flat().length).toBe(330);
  });
});

describe("checking a conversion", () => {
  const lines = sourceLines(TEXT);
  const answer = parseConvertAnswer(
    JSON.stringify({
      items: [
        { category: "control", brand: "Crestron Home", label: "Remote access", address: "sample.mycrestron.com", port: "50001", secret: "Pw-1", lines: [1] },
        { category: "network", label: "Router", address: "192.168.2.1", username: "admin", lines: [3] },
        { category: "power", brand: "WattBox", label: "Outlet 1", notes: "Sonos", lines: [7] },
        // Invented password: must be thrown out, and its line kept as a note.
        { category: "network", label: "Wi-Fi", secret: "Secret98", lines: [9] },
        { category: "access", brand: "Ring", label: "Account", username: "a@b.c", secret: "Zz9", lines: [11] },
      ],
      skip: [2, 4, 5, 6, 8, 10],
    }),
  )!;
  const { items, stats } = finishConversion(answer, lines);

  it("keeps the rows whose values are in the text, with their source", () => {
    expect(items.map((i) => [i.category, i.label, i.source])).toEqual([
      ["control", "Remote access", "text"],
      ["network", "Router", "ovrc"],
      ["power", "Outlet 1", "spreadsheet"],
      ["other", "Note", "spreadsheet"],
      ["access", "Account", "report"],
    ]);
  });
  it("throws out a value that is not in the text and keeps the line as written", () => {
    expect(stats.rejected).toBe(1);
    expect(items.some((i) => i.secret === "Secret98")).toBe(false);
    expect(items.find((i) => i.category === "other")!.notes).toBe("WIFI PASSWORD: Secret99");
  });
  it("accounts for every line", () => {
    expect(stats).toMatchObject({ lines: 8, placed: 4, kept_as_note: 1 });
    // project name, section title and the empty outlet may go
    expect(stats.skipped).toBe(3);
  });
  it("never lets a line go just because the answer said skip", () => {
    const lazy = parseConvertAnswer(JSON.stringify({ items: [], skip: lines.map((l) => l.n) }))!;
    const r = finishConversion(lazy, lines);
    expect(r.items.map((i) => i.notes).join("\n")).toContain("Zz9");
    expect(r.items.map((i) => i.notes).join("\n")).toContain("Router 192.168.2.1 admin");
    expect(r.stats.kept_as_note).toBe(5);
  });
  it("drops exact repeats", () => {
    const twice = parseConvertAnswer(JSON.stringify({ items: [{ category: "power", label: "Outlet 1", notes: "Sonos", lines: [7] }, { category: "power", label: "Outlet 1", notes: "Sonos", lines: [7] }] }))!;
    expect(finishConversion(twice, lines).items.filter((i) => i.category === "power").length).toBe(1);
  });
  it("reads an answer inside a code fence and refuses anything else", () => {
    expect(parseConvertAnswer('```json\n{"items": [], "skip": []}\n```')).toEqual({ items: [], skip: [] });
    expect(parseConvertAnswer("sorry")).toBeNull();
  });
});

describe("for the screen and the AI note", () => {
  const rows = [
    { id: 2, position: 2, category: "network" as const, brand: "Araknis", label: "Router", address: "192.168.2.1", port: null, username: "admin", secret: "TopSecret", notes: null },
    { id: 1, position: 1, category: "control" as const, brand: "Crestron", label: "Processor", address: "192.168.2.31", port: "41794", username: null, secret: null, notes: "rack" },
    { id: 3, position: 3, category: "network" as const, brand: "Araknis", label: "Switch", address: "192.168.2.2", port: null, username: null, secret: null, notes: null },
  ];
  it("groups by system in the fixed order", () => {
    expect(groupItems(rows).map((g) => [g.category, g.items.map((i) => i.id)])).toEqual([["control", [1]], ["network", [2, 3]]]);
    expect(brandsOf(rows)).toEqual(["Araknis", "Crestron"]);
  });
  it("gives the AI note everything but the passwords", () => {
    const text = itemsWithoutSecrets(rows);
    expect(text).toContain("192.168.2.1");
    expect(text).toContain("login admin");
    expect(text).not.toContain("TopSecret");
  });
  it("wants a name on a row and turns blanks into nothing", () => {
    expect(ItemFieldsSchema.safeParse({ category: "audio", label: " " }).success).toBe(false);
    expect(ItemFieldsSchema.parse({ category: "audio", label: "Amp 1", brand: "", secret: "  " })).toMatchObject({ brand: null, secret: null, address: null });
  });
});
