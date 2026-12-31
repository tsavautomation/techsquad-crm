/**
 * Employee activity report (Fred 2026-12-30): check-ins and check-outs, Job Reports not submitted,
 * weekly work hours, per person, since the first day the time clock was used. Read-only.
 *
 *   npx tsx --conditions=react-server --env-file=.env.local scripts/employee-activity-report.ts <out.xlsx> [--from 2026-10-04]
 *
 * Uses the CRM's own engines (Visit = Report rule, timesheet), so the numbers match the screens.
 * The rule's start date is ignored on purpose: every attended visit since --from is counted.
 */
import ExcelJS from "exceljs";
import { createClient } from "@supabase/supabase-js";
import { toDateTimeLocalET, fromDateTimeLocalET, todayET } from "../src/lib/dates";
import { statusFor, visitCounts, type RuleReport, type RuleVisit } from "../src/lib/reports/rule";
import { personDays, weekBlocks } from "../src/lib/time-clock/person-sheet";
import { distanceM, FAR_AWAY_M, minutesLate } from "../src/lib/time-clock/clock";
import { parseFieldDay } from "../src/lib/field-day/day";
import { hoursDecimal, type SheetEntry } from "../src/lib/time-clock/timesheet";
import { projectLabel } from "../src/lib/projects/label";

const out = process.argv[2];
if (!out?.endsWith(".xlsx")) throw new Error("give the .xlsx file to write");
const fromArg = process.argv.indexOf("--from");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

// PostgREST returns at most 1000 rows: page everything.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function all<T>(table: string, cols: string, f: (q: any) => any = (q) => q): Promise<T[]> {
  const rows: T[] = [];
  for (let at = 0; ; at += 1000) {
    const { data, error } = await f(db.from(table).select(cols)).order("id").range(at, at + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...(data as T[]));
    if (data.length < 1000) return rows;
  }
}

type Visit = { id: number; project_id: number | null; kind: string | null; status: string | null; starts_at: string; technician_id: number | null; checked_in_at: string | null; checked_out_at: string | null; auto_closed_at: string | null; service_type: string | null; visits_team: { target_id: number }[]; projects: { title: string | null } | null };
type Attendance = { visit_id: number; employee_id: number; on_way_at: string | null; checked_in_at: string | null; checked_out_at: string | null; auto_closed_at: string | null };
type Entry = SheetEntry & { employee_id: number; place: string | null };

const et = (iso: string | null) => (iso ? toDateTimeLocalET(iso) : null);
const hm = (iso: string | null) => {
  const l = et(iso);
  if (!l) return "";
  const [h, m] = l.slice(11, 16).split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const usDate = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}/${d.slice(0, 4)}`;
const mins = (a: string | null, b: string | null) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 60000) : null);

async function main() {
  const today = todayET();
  const first = (await db.from("time_entries").select("at").is("deleted_at", null).order("at").limit(1)).data?.[0]?.at as string | undefined;
  const from = fromArg > 0 ? process.argv[fromArg + 1] : first ? toDateTimeLocalET(first).slice(0, 10) : today;
  const fromIso = fromDateTimeLocalET(`${from}T00:00`);

  const employees = await all<{ id: number; title: string | null; status: string | null; must_clock_in: boolean; clock_group: string | null }>("employees", "id, title, status, must_clock_in, clock_group", (q) => q.is("deleted_at", null));
  const name = new Map(employees.map((e) => [e.id, e.title ?? `#${e.id}`]));
  const visits = await all<Visit>("visits", "id, project_id, kind, status, starts_at, technician_id, checked_in_at, checked_out_at, auto_closed_at, service_type, visits_team(target_id), projects(title)", (q) =>
    q.gte("starts_at", fromIso).lt("starts_at", fromDateTimeLocalET(`${today}T00:00`)).is("deleted_at", null).is("archived_at", null));
  const attendance = await all<Attendance>("visit_attendance", "id, visit_id, employee_id, on_way_at, checked_in_at, checked_out_at, auto_closed_at", (q) => q.gte("created_at", fromIso));
  const reportsRaw = await all<{ id: number; visit_id: number | null; project_id: number | null; date: string | null; created_at: string; team: { target_id: number }[] }>(
    "job_reports", "id, visit_id, project_id, date, created_at, team:job_reports_team(target_id)", (q) => q.or(`date.gte.${from},created_at.gte.${fromIso}`).is("deleted_at", null));
  const reports: RuleReport[] = reportsRaw.map((r) => ({ id: r.id, visit_id: r.visit_id, project_id: r.project_id, date: r.date, created_at: r.created_at, team: r.team.map((t) => t.target_id) }));
  const entries = await all<Entry>("time_entries", "id, employee_id, kind, at, place, note, reviewed_at, auto_closed, needs_adjustment, project_id, manager_note", (q) => q.is("deleted_at", null));

  const fieldDay = parseFieldDay((await db.from("app_settings").select("value").eq("key", "field_day").maybeSingle()).data?.value);
  const START = fieldDay.time_clock.start_time;
  const HOLIDAYS = new Set(fieldDay.time_off.holidays);
  const att = new Map(attendance.map((a) => [`${a.visit_id}:${a.employee_id}`, a]));
  const reportsByKey = new Map<string, RuleReport[]>();
  for (const r of reports) {
    for (const k of [r.visit_id ? `v${r.visit_id}` : null, r.project_id && r.date ? `p${r.project_id}:${r.date}` : null]) if (k) reportsByKey.set(k, [...(reportsByKey.get(k) ?? []), r]);
  }

  type Sum = { visits: number; checkIns: number; noCheckOut: number; autoClosed: number; onSiteMin: number; officeDays: number; officeOnTime: number; officeLate: number; officeLate10: number; lateMin: number[]; elsewhereDays: number; owed: number; onTime: number; late: number; missing: number; daysWorked: number; clockMin: number; weeks: number; openShifts: number };
  const sums = new Map<number, Sum>();
  const sum = (id: number) => sums.get(id) ?? sums.set(id, { visits: 0, checkIns: 0, noCheckOut: 0, autoClosed: 0, onSiteMin: 0, officeDays: 0, officeOnTime: 0, officeLate: 0, officeLate10: 0, lateMin: [], elsewhereDays: 0, owed: 0, onTime: 0, late: 0, missing: 0, daysWorked: 0, clockMin: 0, weeks: 0, openShifts: 0 }).get(id)!;

  const checkRows: (string | number | null)[][] = [];
  const reportRows: (string | number | null)[][] = [];
  for (const v of visits.sort((a, b) => a.starts_at.localeCompare(b.starts_at))) {
    const date = toDateTimeLocalET(v.starts_at).slice(0, 10);
    const people = [...new Set([v.technician_id, ...v.visits_team.map((t) => t.target_id)].filter((x): x is number => x !== null))];
    const project = v.project_id ? projectLabel(v.projects?.title, v.project_id) : `Visit #${v.id}`;
    const rule: RuleVisit = { id: v.id, project_id: v.project_id, project, date, people, cancelled: v.status === "Cancelled" || v.kind === "Internal", attended: Boolean(v.checked_in_at || v.checked_out_at || v.status === "Done") };
    if (rule.cancelled) continue;
    for (const p of people) {
      const a = att.get(`${v.id}:${p}`);
      // Per-person check-ins exist since 2026-10-22; before that the visit's own times stand for everyone going.
      const cin = a ? a.checked_in_at : v.checked_in_at;
      const cout = a ? a.checked_out_at : v.checked_out_at;
      const auto = a ? a.auto_closed_at : v.auto_closed_at;
      const s = sum(p);
      s.visits++;
      const onSite = mins(cin, cout);
      if (cin) s.checkIns++;
      if (cin && !cout) s.noCheckOut++;
      if (auto) s.autoClosed++;
      if (onSite && onSite > 0) s.onSiteMin += onSite;
      checkRows.push([name.get(p) ?? `#${p}`, usDate(date), project, v.service_type ?? v.kind ?? "", v.status ?? "", hm(v.starts_at), a ? hm(a.on_way_at) : "", hm(cin), hm(cout), onSite !== null && onSite >= 0 ? hoursDecimal(onSite) : null, !cin ? "No check-in" : !cout ? "No check-out" : auto ? "Closed by the system" : "", a ? "Own" : "Visit's", v.id]);
    }
    if (!visitCounts(rule, null)) continue;
    const mine = [...new Set([...(reportsByKey.get(`v${v.id}`) ?? []), ...(v.project_id ? reportsByKey.get(`p${v.project_id}:${date}`) ?? [] : [])])];
    for (const st of statusFor(rule, mine)) {
      const s = sum(st.employee_id);
      s.owed++;
      if (st.status === "on_time") s.onTime++;
      else if (st.status === "late") s.late++;
      else s.missing++;
      if (st.status !== "on_time") reportRows.push([name.get(st.employee_id) ?? `#${st.employee_id}`, usDate(date), project, st.status === "missing" ? "Not submitted" : "Late", st.filed_on ? usDate(st.filed_on) : "", st.filed_on ? Math.round((Date.parse(st.filed_on) - Date.parse(date)) / 86400000) : null, v.id, st.report_id]);
    }
  }

  // Hours from the time clock, with the CRM's own shift pairing; weeks run Monday to Sunday.
  const byEmp = Map.groupBy(entries, (e) => e.employee_id);
  const weeksAll = new Set<string>();
  const weekly = new Map<number, Map<string, number>>();
  const dayRows: (string | number | null)[][] = [];
  for (const [id, list] of byEmp) {
    const days = personDays(list, from, today);
    const s = sum(id);
    for (const d of days) {
      if (!d.shifts.length) continue;
      s.daysWorked++;
      s.clockMin += d.minutes;
      const open = d.shifts.filter((x) => !x.outAt).length;
      s.openShifts += open;
      const firstIn = list.find((e) => e.id === d.shifts[0].inId);
      const place = firstIn?.place ?? "Unknown";
      const late = minutesLate(toDateTimeLocalET(d.shifts[0].inAt).slice(11, 16), START);
      // A first clock-in 4+ hours after the start is not a late arrival (a test, or an afternoon shift): not judged.
      const judged = place === "Office" && late < 240;
      if (judged) {
        s.officeDays++;
        if (late === 0) s.officeOnTime++;
        else { s.officeLate++; s.lateMin.push(late); if (late >= 10) s.officeLate10++; }
      } else s.elsewhereDays++;
      dayRows.push([name.get(id) ?? `#${id}`, usDate(d.date), hm(d.shifts[0].inAt), place, judged ? late : null, place !== "Office" ? "" : !judged ? "Not a normal start" : late === 0 ? "On time" : "Late", hm(d.shifts.at(-1)!.outAt), hoursDecimal(d.minutes), d.shifts.length, [...new Set(d.shifts.flatMap((x) => x.flags))].join(", ")]);
    }
    const w = new Map<string, number>();
    for (const b of weekBlocks(days)) if (b.minutes > 0) { w.set(b.monday, b.minutes); weeksAll.add(b.monday); }
    weekly.set(id, w);
    s.weeks = w.size;
  }

  // Check-ins made far from the job: the phone's position at the moment of the check-in against the job address.
  type GeoEntry = { id: number; employee_id: number; kind: string; at: string; visit_id: number | null; lat: number | null; lng: number | null; accuracy_m: number | null };
  const geoEntries = await all<GeoEntry>("time_entries", "id, employee_id, kind, at, visit_id, lat, lng, accuracy_m", (q) => q.eq("kind", "visit_in").is("deleted_at", null));
  const visitIds = [...new Set(geoEntries.map((e) => e.visit_id).filter((x): x is number => x !== null))];
  type Addr = { street?: string; city?: string; state?: string; zip?: string } | null;
  const siteOf = new Map<number, { project: string; address: string | null }>();
  for (let i = 0; i < visitIds.length; i += 200) {
    const { data, error } = await db.from("visits").select("id, project_id, projects(title, job_address)").in("id", visitIds.slice(i, i + 200));
    if (error) throw new Error(error.message);
    for (const v of data as unknown as { id: number; project_id: number | null; projects: { title: string | null; job_address: Addr } | null }[]) {
      const a = v.projects?.job_address;
      siteOf.set(v.id, { project: v.project_id ? projectLabel(v.projects?.title, v.project_id) : `Visit #${v.id}`, address: (a ? [a.street, a.city, [a.state, a.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "") || null });
    }
  }
  const geocodes = new Map<string, { lat: number; lng: number }>();
  for (let at = 0; ; at += 1000) {
    const { data, error } = await db.from("geocodes").select("address, lat, lng").order("address").range(at, at + 999);
    if (error) throw new Error(error.message);
    for (const g of data as { address: string; lat: number; lng: number }[]) geocodes.set(g.address, { lat: Number(g.lat), lng: Number(g.lng) });
    if (data.length < 1000) break;
  }
  const tc = parseFieldDay((await db.from("app_settings").select("value").eq("key", "field_day").maybeSingle()).data?.value).time_clock;
  const office = tc.office_lat !== null && tc.office_lng !== null ? { lat: tc.office_lat, lng: tc.office_lng } : null;
  const MILE = 1609.344;
  const miles = (m: number) => Math.round((m / MILE) * 100) / 100;
  type Far = { n: number; located: number; far: number; mile: number; five: number; atOffice: number; noGps: number; noSite: number; worst: number };
  const fars = new Map<number, Far>();
  const farRows: (string | number | null)[][] = [];
  for (const e of geoEntries) {
    const f = fars.get(e.employee_id) ?? fars.set(e.employee_id, { n: 0, located: 0, far: 0, mile: 0, five: 0, atOffice: 0, noGps: 0, noSite: 0, worst: 0 }).get(e.employee_id)!;
    f.n++;
    const site = e.visit_id ? siteOf.get(e.visit_id) : undefined;
    const there = site?.address ? geocodes.get(site.address.trim().replace(/\s+/g, " ").toLowerCase()) : undefined;
    if (e.lat === null || e.lng === null) { f.noGps++; continue; }
    if (!site || !there) { f.noSite++; continue; }
    f.located++;
    const here = { lat: Number(e.lat), lng: Number(e.lng) };
    // The phone's own uncertainty is given to the person: only the distance beyond it counts.
    const d = Math.max(0, distanceM(here, there) - (e.accuracy_m ?? 0));
    if (d <= FAR_AWAY_M) continue;
    const atOffice = office ? distanceM(here, office) <= 300 : false;
    f.far++;
    if (d >= MILE) f.mile++;
    if (d >= 5 * MILE) f.five++;
    if (atOffice) f.atOffice++;
    f.worst = Math.max(f.worst, d);
    const day = toDateTimeLocalET(e.at).slice(0, 10);
    farRows.push([name.get(e.employee_id) ?? `#${e.employee_id}`, usDate(day), hm(e.at), site.project, site.address, miles(d), d < MILE ? "1,000 ft to 1 mile" : d < 5 * MILE ? "1 to 5 miles" : "5+ miles", atOffice ? "At the office" : "", e.accuracy_m === null ? null : Math.round(e.accuracy_m * 3.28084), e.visit_id]);
  }

  // Days off and absences as the Time off screen keeps them (one row per person per day); removed rows are shown apart.
  type Off = { employee_id: number; day: string; kind: string; minutes: number; note: string | null; auto: boolean; deleted_at: string | null };
  const offs = await all<Off>("time_off_entries", "id, employee_id, day, kind, minutes, note, auto, deleted_at", (q) => q.gte("day", from));
  const offSums = new Map<number, { paid: number; paidMin: number; unpaid: number; absent: number; absentMin: number; removed: number; days: string[] }>();
  const offRows: (string | number | null)[][] = [];
  for (const o of offs.sort((a, b) => a.day.localeCompare(b.day))) {
    const s = offSums.get(o.employee_id) ?? { paid: 0, paidMin: 0, unpaid: 0, absent: 0, absentMin: 0, removed: 0, days: [] };
    offSums.set(o.employee_id, s);
    const absence = o.kind === "Unrequested absence";
    const holiday = HOLIDAYS.has(o.day);
    if (o.deleted_at) { if (absence && !holiday) s.removed++; }
    else if (absence) { s.absent++; s.absentMin += o.minutes; s.days.push(usDate(o.day).slice(0, -5)); }
    else if (o.kind === "Paid absence") { s.paid++; s.paidMin += o.minutes; }
    else s.unpaid++;
    offRows.push([name.get(o.employee_id) ?? `#${o.employee_id}`, usDate(o.day), o.kind, hoursDecimal(o.minutes), o.deleted_at ? (holiday ? "Removed (company holiday)" : "Removed") : "Stands", o.auto ? "System (nightly check)" : "Office or request", o.note]);
  }

  const wb = new ExcelJS.Workbook();
  const sheet = (title: string, head: string[], rows: (string | number | null)[][], widths: number[]) => {
    const ws = wb.addWorksheet(title, { views: [{ state: "frozen", ySplit: 1, xSplit: 1 }] });
    ws.addRow(head).eachCell((c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF13294B" } }; c.alignment = { wrapText: true, vertical: "middle" }; });
    rows.forEach((r) => ws.addRow(r));
    widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: head.length } };
    return ws;
  };
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : null);
  const people = [...sums.keys()].sort((a, b) => (name.get(a) ?? "").localeCompare(name.get(b) ?? ""));
  const median = (a: number[]) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] : null);

  const sm = sheet("Summary", ["Employee", "Visits scheduled", "Checked in", "Check-in %", "No check-out", "Closed by the system", "Hours on site", "Reports owed", "On time", "Late", "Not submitted", "Reports on time %", "Days clocked in", "Days clocked in at the office", "Office: on time", "Office: late", "Office: late 10+ min", "Office on time %", "Typical minutes late (median of late days)", "Days clocked in somewhere else", "Clock hours", "Weeks worked", "Average hours per week", "Shifts never clocked out"],
    people.map((id) => { const s = sums.get(id)!; return [name.get(id) ?? `#${id}`, s.visits, s.checkIns, pct(s.checkIns, s.visits), s.noCheckOut, s.autoClosed, hoursDecimal(s.onSiteMin), s.owed, s.onTime, s.late, s.missing, pct(s.onTime, s.owed), s.daysWorked, s.officeDays, s.officeOnTime, s.officeLate, s.officeLate10, pct(s.officeOnTime, s.officeDays), median(s.lateMin), s.elsewhereDays, hoursDecimal(s.clockMin), s.weeks, s.weeks ? Math.round((s.clockMin / 60 / s.weeks) * 10) / 10 : null, s.openShifts]; }),
    [28, 10, 10, 10, 10, 10, 10, 10, 9, 9, 11, 11, 10, 11, 9, 9, 10, 10, 12, 11, 10, 9, 11, 11]);
  sm.getRow(1).height = 48;

  const weeks = [...weeksAll].sort();
  const clocked = people.filter((id) => weekly.get(id)?.size);
  sheet("Weekly hours", ["Employee", ...weeks.map((w) => `Week of ${usDate(w)}`), "Total"],
    clocked.map((id) => { const w = weekly.get(id)!; return [name.get(id) ?? `#${id}`, ...weeks.map((k) => (w.has(k) ? hoursDecimal(w.get(k)!) : null)), hoursDecimal([...w.values()].reduce((a, b) => a + b, 0))]; }),
    [28, ...weeks.map(() => 11), 10]).getRow(1).height = 32;

  sheet("Daily clock", ["Employee", "Date", "First clock-in", "Clocked in at", "Minutes late (office)", "Office punctuality", "Last clock-out", "Hours", "Shifts", "Flags"], dayRows.sort((a, b) => String(a[0]).localeCompare(String(b[0]))), [28, 12, 13, 13, 11, 13, 13, 8, 8, 30]);
  sheet("Absences summary", ["Employee", "Absences with no request (standing)", "Hours of those", "Dates of those", "Absences removed afterwards", "Paid days off", "Paid hours off", "Unpaid days off"],
    [...offSums.entries()].sort((a, b) => b[1].absent - a[1].absent || b[1].removed - a[1].removed || (name.get(a[0]) ?? "").localeCompare(name.get(b[0]) ?? "")).map(([id, s]) => [name.get(id) ?? `#${id}`, s.absent, hoursDecimal(s.absentMin), s.days.join(", "), s.removed, s.paid, hoursDecimal(s.paidMin), s.unpaid]),
    [28, 13, 10, 40, 12, 10, 10, 10]).getRow(1).height = 48;
  sheet("Absences", ["Employee", "Date", "Kind", "Hours", "Status", "Entered by", "Note"], offRows.sort((a, b) => String(a[0]).localeCompare(String(b[0]))), [28, 12, 22, 8, 10, 22, 60]);
  sheet("Check-ins and outs", ["Employee", "Date", "Project", "Type", "Visit status", "Scheduled", "On the way", "Checked in", "Checked out", "Hours on site", "Problem", "Times are", "Visit #"], checkRows.sort((a, b) => String(a[0]).localeCompare(String(b[0]))), [28, 12, 44, 16, 12, 11, 11, 11, 11, 9, 20, 9, 9]);
  sheet("Far check-ins summary", ["Employee", "Job check-ins", "With a position and a located job", "Far from the job (1,000 ft+)", "Far %", "1 mile or more", "5 miles or more", "Made at the office", "Farthest (miles)", "No position from the phone", "Job address not located"],
    [...fars.entries()].sort((a, b) => b[1].mile - a[1].mile || b[1].far - a[1].far).map(([id, f]) => [name.get(id) ?? `#${id}`, f.n, f.located, f.far, pct(f.far, f.located), f.mile, f.five, f.atOffice, f.far ? miles(f.worst) : null, f.noGps, f.noSite]),
    [28, 10, 13, 12, 8, 10, 10, 10, 10, 12, 12]).getRow(1).height = 48;
  sheet("Far check-ins", ["Employee", "Date", "Checked in at", "Project", "Job address", "Miles from the job", "How far", "Where", "Phone accuracy (ft)", "Visit #"], farRows.sort((a, b) => String(a[0]).localeCompare(String(b[0])) || Number(b[5]) - Number(a[5])), [28, 12, 12, 40, 44, 10, 18, 14, 10, 9]);
  sheet("Reports late or missing", ["Employee", "Visit date", "Project", "Status", "Filed on", "Days late", "Visit #", "Report #"], reportRows.sort((a, b) => String(a[0]).localeCompare(String(b[0])) || String(a[3]).localeCompare(String(b[3]))), [28, 12, 44, 14, 12, 9, 9, 9]);
  sheet("Read me", ["How to read this report"], [
    [`Period: ${usDate(from)} (first day the CRM time clock was used) to ${usDate(today)}, visits up to yesterday. Times are Eastern.`],
    ["Check-ins: one line per person per visit. Since 10/22/2026 each person checks in on their own phone (column Times are = Own); before that the visit's single check-in stands for everyone going."],
    [`Office punctuality: the first clock-in of the day, when it was made at the office, against the start time set in the CRM (${START}). One minute after it already counts as late; the 10+ column leaves the small delays out. Days whose first clock-in was at a job site or somewhere else, or 4 hours or more after the start time (a test or an afternoon shift), are counted apart and not judged.`],
    ["Reports: every visit that was attended (checked in or out, or marked Done) owes one Job Report from each person going. On time = filed on the visit's day; Late = filed later; Not submitted = none found. Cancelled and internal visits owe nothing."],
    ["Hours: from clock-in / clock-out, paired the same way as the Time clock screens. Weeks run Monday to Sunday. A shift still waiting for a corrected clock-out counts 0 hours."],
    ["Far check-ins: the position of the phone at the moment of a job check-in, against the job address. The phone's own uncertainty is subtracted first, and anything within 1,000 ft counts as being there (the same limit at which the app asks whether to continue). A wrong job address in the CRM also shows as far, so check the address before judging. Check-ins with no position (the phone gave none) are counted apart."],
    ["Absences: the days kept on the Time off screen. Since 11/17/2026 the system marks, every night, anyone who had to clock in on a weekday and did not, with no time off entered (Absence with no request); company holidays are skipped. Removed = the office took the absence back, or a clock-in or an approved day off replaced it. Paid and unpaid days off are entered by the office or come from an approved request. Before 11/17/2026 absences were not tracked."],
    ["No pay rates or amounts are in this file."],
  ], [140]);

  await wb.xlsx.writeFile(out);
  const t = [...sums.values()].reduce((a, s) => ({ visits: a.visits + s.visits, owed: a.owed + s.owed, missing: a.missing + s.missing, late: a.late + s.late, min: a.min + s.clockMin }), { visits: 0, owed: 0, missing: 0, late: 0, min: 0 });
  console.log(`far check-ins ${farRows.length} of ${geoEntries.length}; start time ${START}; from ${from} to ${today}: ${visits.length} visits, ${people.length} people, person-visits ${t.visits}, reports owed ${t.owed} (late ${t.late}, missing ${t.missing}), clock hours ${hoursDecimal(t.min)}, weeks ${weeks.length}, clocked people ${clocked.length}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
