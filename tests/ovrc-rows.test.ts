// OV-c OvrC devices into System Credentials and Details: the pure rules (src/lib/systems/ovrc.ts).
import { describe, expect, it } from "vitest";
import { deviceCategory, isFactoryName, ovrcRows, type OvrcFile } from "@/lib/systems/ovrc";

const file: OvrcFile = {
  project_id: 1,
  customer: "Test",
  location: "House",
  read_at: "2027-01-02",
  wifi: [{ ssid: "Casa 5G" }, { ssid: "Guests" }],
  devices: [
    { name: "Wattbox Rack", manufacturer: "WattBox", model: "WB-800-IPVM-12", ip: "192.168.1.50", mac: "14:3F:C3:0C:C3:20", firmware: "2.10.0", outlets: [{ n: 1, name: "Nax 8" }, { n: 2, name: "Outlet 2" }, { n: 3, name: "Controlled 3" }, { n: 4, name: "Modem" }] },
    { name: "Switch Rack", manufacturer: "Araknis", model: "AN-310-SW-R-24-POE", ip: "192.168.1.2", mac: "D4:6A:91:00:00:01", status: "offline", ports: [{ n: 1, name: "Port 1" }, { n: 2, name: "AP Living" }, { n: 3, name: "3", connected: "Camera Front" }] },
    { name: "Wattbox Bed", manufacturer: "WattBox", model: "WB-150-IPW-1B-2", ip: "192.168.1.60", mac: "14:3F:C3:0C:CD:B1", outlets: [{ n: 1, name: "Controlled 1" }] },
  ],
};

describe("factory names", () => {
  it("knows the names a WattBox or a switch gives by itself", () => {
    for (const n of ["Outlet 3", "outlet3", "Controlled 1", "Port 7", "LAN 4", "12", "1/0/4", "", "N/A", "spare"]) expect(isFactoryName(n), n).toBe(true);
    for (const n of ["Nax 8", "Switch 16", "Apple TV gourmet", "UDM", "Port to garage", "Sonos Ele"]) expect(isFactoryName(n), n).toBe(false);
  });
});

describe("the rows of one job", () => {
  it("adds devices, named outlets, named ports and Wi-Fi on an empty job", () => {
    const { rows, counts } = ovrcRows(file, []);
    expect(counts).toMatchObject({ addDevices: 3, addOutlets: 2, addPorts: 2, addWifi: 2, factory: 4, haveDevices: 0, haveNamed: 0 });
    expect(rows.find((r) => r.label === "Wattbox Rack")).toMatchObject({ category: "power", brand: "WattBox", address: "192.168.1.50", secret: null });
    expect(rows.find((r) => r.label === "Wattbox Rack")?.notes).toBe("Model WB-800-IPVM-12 · MAC 14:3F:C3:0C:C3:20 · Firmware 2.10.0");
    expect(rows.find((r) => r.label === "Wattbox Rack · Outlet 4")).toMatchObject({ category: "power", notes: "Modem" });
    expect(rows.some((r) => r.label === "Wattbox Rack · Outlet 2" || r.label === "Wattbox Bed · Outlet 1")).toBe(false);
    expect(rows.find((r) => r.label === "Switch Rack")).toMatchObject({ category: "network", brand: "Araknis" });
    expect(rows.find((r) => r.label === "Switch Rack")?.notes).toContain("Offline in OvrC when read");
    expect(rows.find((r) => r.label === "Switch Rack · Port 3")?.notes).toBe("Camera Front");
    expect(rows.filter((r) => r.label === "Wi-Fi").map((r) => r.address)).toEqual(["Casa 5G", "Guests"]);
  });

  it("leaves out what the job already has, by IP, by MAC in the notes, by name", () => {
    const { rows, counts } = ovrcRows(file, [
      { category: "power", label: "WattBox", address: "192.168.1.50", notes: null },
      { category: "network", label: "USW 24", address: null, notes: "mac d4-6a-91-00-00-01" },
      { category: "power", label: "wattbox rack · outlet 4", address: null, notes: "Modem" },
      { category: "network", label: "Wi-Fi", address: "casa 5g", notes: null },
    ]);
    expect(counts).toMatchObject({ addDevices: 1, haveDevices: 2, addOutlets: 1, addWifi: 1, haveNamed: 2 });
    expect(rows.map((r) => r.label)).toEqual(["Wattbox Rack · Outlet 1", "Switch Rack · Port 2", "Switch Rack · Port 3", "Wattbox Bed", "Wi-Fi"]);
  });

  it("is empty when run a second time", () => {
    const first = ovrcRows(file, []).rows;
    expect(ovrcRows(file, first).rows).toEqual([]);
  });

  it("puts a WattBox under power whatever it is called", () => {
    expect(deviceCategory({ name: "Network rack", model: "WB-800-IPVM-12" })).toBe("power");
    expect(deviceCategory({ name: "Luma NVR", manufacturer: "Luma" })).toBe("cameras");
  });
});
