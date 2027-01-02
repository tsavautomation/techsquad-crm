import { describe, expect, it } from "vitest";
import { groupReportFacts, systemOfFact } from "@/lib/systems/from-reports";

const f = (category: string, label: string, value = "") => ({ category, label, value });

describe("SD-b facts from the reports, by system", () => {
  it("goes by the first system word in the name", () => {
    expect(systemOfFact(f("config", "Guest1/Guest2/Guest3 AP 5 GHz power", "Medium"))).toBe("network");
    expect(systemOfFact(f("device", "Touch panels (TP) entrance and Game Room"))).toBe("control");
    expect(systemOfFact(f("device", "PTZ camera Dock"))).toBe("cameras");
    expect(systemOfFact(f("device", "Keypad near stairs, 1st floor"))).toBe("lighting");
    expect(systemOfFact(f("config", "NAX zones 1 and 2 impedance", "Set to 4 Ω"))).toBe("audio");
  });
  it("falls back on the kind of fact, then on its text", () => {
    expect(systemOfFact(f("outlet", "Outlet 3", "Cable modem"))).toBe("power");
    expect(systemOfFact(f("outlet", "Outdoor switch port 4", "Camera Deck left side"))).toBe("network");
    expect(systemOfFact(f("access", "Parking", "Street"))).toBe("access");
    expect(systemOfFact(f("device", "Rack 2", "Holds the Sonos amps"))).toBe("audio");
    expect(systemOfFact(f("credential", "Streaming", "x"))).toBe("accounts");
    expect(systemOfFact(f("other", "Smoke detectors", "Bed 3"))).toBe("other");
  });
  it("leaves what the client wishes out", () => {
    expect(systemOfFact(f("client", "Client contact Caue", "likes the TV low"))).toBeNull();
  });
  it("groups in the cards' order, newest report first", () => {
    const rows = [
      { id: 1, job_report_id: 1, report_date: "2026-01-05", ...f("device", "Sonos Port 1") },
      { id: 2, job_report_id: 2, report_date: "2026-11-09", ...f("device", "Sonos Amp") },
      { id: 3, job_report_id: 2, report_date: "2026-11-09", ...f("device", "Crestron processor") },
      { id: 4, job_report_id: 2, report_date: "2026-11-09", ...f("client", "Wish") },
    ];
    const g = groupReportFacts(rows);
    expect(g.map((x) => x.category)).toEqual(["control", "audio"]);
    expect(g[1].facts.map((x) => x.id)).toEqual([2, 1]);
  });
});
