import { Fragment } from "react";
import { BackLink } from "@/components/shell/back-link";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock, Pencil } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { MASK } from "@/lib/crypto";
import { formatDateTime } from "@/lib/dates";
import { getRecord, recordsDb, userNames } from "@/lib/records/data";
import { loadRecord } from "@/lib/records/load";
import type { FileItem } from "@/lib/records/values";
import { evaluateRules, type Values } from "@/lib/rules/evaluate";
import { getTable } from "@/registry";
import { canDo, canLockAction, canOpen } from "@/registry/permissions";
import { recordHref, tableFromRoute, tableHref } from "@/registry/routes";
import type { FieldDef, TableDef } from "@/registry/types";
import { FieldValue } from "@/components/records/field-value";
import { FileGallery } from "@/components/records/file-gallery";
import { SensitiveValue } from "@/components/records/sensitive-value";
import { RecordToolbar } from "@/components/records/record-toolbar";
import { WorkflowPanel, type WorkflowPanelData } from "@/components/records/workflow-panel";
import { ChecklistPanel, FilesPod, NotesPanel, OpenFromLink } from "@/components/records/record-panels";
import { HistoryList, RelatedList, Section, SubListTable } from "@/components/records/record-sections";
import { canModule, loadChecklist, loadHistory, loadNotes, loadPeople, loadPodFiles, loadRelated, loadSubLists, type ModuleAction } from "@/lib/records/extras";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getLang, getT } from "@/i18n/server";
import { ReturnCardPanel, VisitFieldPanel } from "@/components/field-day/record-panels";
import { localizeReturnCard } from "@/lib/field-day/return-card-text";
import { localized } from "@/i18n/registry";
import { MessagePanel } from "@/components/contact/message-panel";
import { PartnerStats } from "@/components/contact/partner-stats";
import { PerformancePanel } from "@/components/performance/performance-panel";
import { DeficiencyPanel } from "@/components/reports/deficiency-panel";
import { EmployeeDeficiencies } from "@/components/reports/employee-deficiencies";
import { PendingItems } from "@/components/project/pending-items";
import { RequestsPanel } from "@/components/project/requests-panel";
import { MaintenancePlan } from "@/components/project/maintenance-plan";
import { FieldDataPanel } from "@/components/field-day/field-data-panel";
import { PunchListPanel } from "@/components/project/punch-list-panel";
import { ReportOverview } from "@/components/project/report-overview";
import { SiteHistory } from "@/components/project/site-history";
import { ProjectBrief } from "@/components/project/project-brief";
import { ProjectEquipment } from "@/components/project/equipment";
import { ProposedVisitPanel } from "@/components/schedule/proposed-visit-panel";
import { AssignProjectPanel } from "@/components/project/assign-project-panel";
import { RealityPanel } from "@/components/reports/reality-panel";
import { ScorecardPanel } from "@/components/reports/scorecard-panel";
import { ProjectHours } from "@/components/project/project-hours";
import { JobCosting } from "@/components/project/job-costing";
import { StockLevels } from "@/components/product/stock-levels";
import { PayRatePanel } from "@/components/employee/pay-rate-panel";
import { WorkTripsPanel } from "@/components/employee/work-trips-panel";
import { PaySchedulePanel } from "@/components/employee/pay-schedule-panel";
import { Timeline } from "@/components/contact/timeline";
import { loadMessagePanel } from "@/lib/messages/load";
import { PortalPanel } from "@/components/project/portal-panel";
import { loadPortalPanel } from "@/lib/portal/staff-data";
import { loadTimeline } from "@/lib/records/timeline";
import { RevealLog } from "@/components/records/reveal-log";
import { SystemDetails } from "@/components/project/system-details";
import { FieldHeading, sectionStyle } from "@/components/ui/section-tone";
import { FinanceCard } from "@/components/project/finance-card";
import { MaterialsCard } from "@/components/project/materials-card";
import { PaymentStatusBadge } from "@/components/finance/payment-status-badge";
import { financialStatus, ordinal, paymentNumbers, type FinRow } from "@/lib/finance/status";
import { loadFinanceSettings } from "@/lib/finance/settings";
import { todayET } from "@/lib/dates";
import { projectLabel } from "@/lib/projects/label";


export async function generateMetadata(props: PageProps<"/[module]/[tab]/[id]">) {
  const { module, tab, id } = await props.params;
  const t = tableFromRoute(module, tab);
  const tr = await getT();
  const row = t && Number.isInteger(Number(id)) ? await getRecord(t, Number(id)) : null;
  return { title: t?.name === "projects" && row ? projectLabel(row.title, row.id) : (row?.title ?? (t ? `${tr(t.itemLabel)} #${id}` : tr("Not found"))) };
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default async function RecordPage(props: PageProps<"/[module]/[tab]/[id]">) {
  const tr = await getT();
  const { module, tab, id } = await props.params;
  const t = localized(tableFromRoute(module, tab), await getLang());
  const recordId = Number(id);
  if (!t || !Number.isInteger(recordId)) notFound();
  const user = await requireUser();
  if (!canOpen(user.permissions, t, getTable)) notFound();

  const rec = await loadRecord(t, recordId, user.permissions);
  if (!rec) notFound();
  const { row, values, labels } = rec;
  // Return cards keep their Details in English; the page shows them in the viewer's language (SPEC §9.1 J-i).
  if (t.name === "tasks" && typeof values.details === "string") values.details = localizeReturnCard(values.details, tr);
  const { visible } = evaluateRules(t, values);
  const [names, computed] = await Promise.all([userNames([row], ["created_by", "updated_by"]), computedValues(t, recordId)]);

  const locked = row.locked === true;
  const perms = user.permissions;
  const canEdit = canDo(perms, t, "modify", getTable) && (!locked || canLockAction(perms, t, "modify_locked", getTable));
  // Fields kept off the form (old Pending 1–5, check-in times…) only show once they hold something;
  // a heading on a skipped field moves to the next field shown.
  const fields: FieldDef[] = [];
  let carry: string | undefined;
  for (const f of t.fields) {
    if (!visible.has(f.name) || (t.parent && f.name === t.parent.field)) continue;
    // SD-a: a project's System Credentials are the cards under the fields (SystemDetails), not a field here.
    if (t.name === "projects" && f.name === "system_credentials") {
      carry ??= f.heading;
      continue;
    }
    if ((f.formHidden && isBlank(values[f.name])) || (f.requires && !user.isSysadmin && !perms.has(f.requires))) {
      carry ??= f.heading;
      continue;
    }
    fields.push(carry && !f.heading ? { ...f, heading: carry } : f);
    carry = undefined;
  }

  // Record features (SPEC §1.3), each gated by WebAuthor's module permissions (SPEC §7.4).
  const db = await recordsDb();
  const [may, related, subLists] = await Promise.all([
    Promise.all(
      (["activity_history_view", "activity_history_add", "notes_allow_delete", "notes_allow_delete_of_my_notes", "files_view_files_pod", "files_add_new", "files_allow_delete", "audit_log"] as const).map(
        async (a) => [a, await canModule(perms, t, a)] as const,
      ),
    ).then((pairs) => Object.fromEntries(pairs) as Record<ModuleAction, boolean>),
    loadRelated(t, recordId, perms),
    loadSubLists(t, recordId, perms),
  ]);
  const [notes, checklist, podFiles, history, people] = await Promise.all([
    may.activity_history_view ? loadNotes(db, t, recordId) : Promise.resolve([]),
    loadChecklist(db, t, recordId),
    may.files_view_files_pod ? loadPodFiles(db, t, recordId) : Promise.resolve([]),
    may.audit_log ? loadHistory(db, t, recordId) : Promise.resolve([]),
    loadPeople(db), // notes' @tags and the checklist's "assign to" (F11-a)
    // Opening the record clears my tags on it from the alerts bell.
    db.from("record_mentions").update({ seen_at: new Date().toISOString() }).eq("user_id", user.id).eq("table_name", t.name).eq("record_id", recordId).is("seen_at", null),
  ]);
  const canModify = canDo(perms, t, "modify", getTable);
  // F4: contact log, message templates and the client timeline on Projects and Contacts.
  const client = t.detailAddon === "project" || t.detailAddon === "contact" ? t.name as "projects" | "contacts" : null;
  const [{ data: workflow }, messages, timeline, portal] = await Promise.all([
    db.rpc("workflow_panel", { p_table: t.name, p_id: recordId }),
    client ? loadMessagePanel(db, user, client, recordId) : Promise.resolve(null),
    client ? loadTimeline(db, perms, client, recordId) : Promise.resolve(null),
    // F6: the customer portal card (who sees the project, documents and apps shown).
    client === "projects" ? loadPortalPanel(recordId) : Promise.resolve(null),
  ]);

  // Phones: one column — header, workflow, add-on cards, toolbar, fields, sections (flex `order`).
  // Wide screens (xl): toolbar and fields on the left; workflow, cards and sections stacked on the right.
  // The column wrappers are `contents` on phones, so every block is ordered by the outer flex column.
  const toolbar = (
    <RecordToolbar
      table={t.name}
      id={recordId}
      listHref={tableHref(t)}
      locked={locked}
      archived={Boolean(row.archived_at)}
      can={{
        submit: Boolean(t.submit?.showButton) && canModify,
        lock: canLockAction(perms, t, "lock_unlock", getTable),
        archive: canDo(perms, t, "archive", getTable),
        delete: canDo(perms, t, "delete", getTable) && (!locked || canLockAction(perms, t, "delete_locked", getTable)),
      }}
    />
  );
  return (
    <div className="mx-auto max-w-[1600px]">
      <BackLink fallback={tableHref(t)} label={t.label} />
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {/* PJ-c: a project's title carries its number. */}
          <h1 className="text-2xl font-semibold break-words">{t.name === "projects" ? projectLabel(row.title, row.id) : (row.title ?? `${t.itemLabel} #${row.id}`)}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {t.name !== "projects" && <span>#{row.id}</span>}
            {locked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
                <Lock className="size-3" aria-hidden /> {tr("Submitted")}
              </span>
            )}
            {row.archived_at ? <span className="rounded-full bg-muted px-2 py-0.5">{tr("Archived")}</span> : null}
          </p>
        </div>
        {canEdit && (
          <Link href={`${recordHref(t, row.id)}/edit`} className={cn(buttonVariants(), "h-11 shrink-0 gap-1.5 px-4")}>
            <Pencil className="size-4" aria-hidden /> {tr("Edit")}
          </Link>
        )}
      </div>

      <div className="hidden xl:block">{toolbar}</div>
      <div className="flex flex-col xl:grid xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:items-start xl:gap-6">
      <div className="contents xl:col-start-2 xl:row-start-1 xl:block">
      {workflow && <WorkflowPanel table={t.name} id={recordId} data={workflow as WorkflowPanelData} />}
      {t.detailAddon === "visit" && row.status === "Proposed" && (
        <ProposedVisitPanel
          visitId={recordId}
          canDecide={canModify}
          reportId={typeof row.proposed_from_report_id === "number" ? row.proposed_from_report_id : null}
          missing={t.fields.filter((f) => f.required && f.name !== "status" && (row[f.name] === null || row[f.name] === undefined || row[f.name] === "")).map((f) => f.label)}
        />
      )}
      {t.detailAddon === "visit" && <AssignProjectPanel table="visits" id={recordId} />}
      {t.name === "job_reports" && <AssignProjectPanel table="job_reports" id={recordId} />}
      {t.detailAddon === "visit" && <VisitFieldPanel visitId={recordId} />}
      {t.detailAddon === "visit" && <RealityPanel table="visits" id={recordId} />}
      {t.detailAddon === "task" && <ReturnCardPanel taskId={recordId} />}
      {t.detailAddon === "organization" && <PartnerStats orgId={recordId} user={user} />}
      {t.detailAddon === "employee" && <PerformancePanel employeeId={recordId} user={user} />}
      {t.detailAddon === "employee" && <ScorecardPanel employeeId={recordId} user={user} />}
      {t.detailAddon === "employee" && <EmployeeDeficiencies employeeId={recordId} user={user} />}
      {t.detailAddon === "deficiency" && <DeficiencyPanel id={recordId} status={String(row.status ?? "")} canExcuse={canModify} />}
      {t.detailAddon === "credential" && <RevealLog table={t.name} id={recordId} user={user} />}
      {t.detailAddon === "project" && <ProjectBrief projectId={recordId} user={user} />}
      {t.detailAddon === "visit" && canModify && <FieldDataPanel visitId={recordId} />}
      {t.detailAddon === "project" && <PunchListPanel projectId={recordId} user={user} />}
      {t.name === "job_reports" && <RealityPanel table="job_reports" id={recordId} />}
      {t.detailAddon === "project" && <ProjectHours projectId={recordId} user={user} />}
      {t.detailAddon === "project" && <JobCosting projectId={recordId} user={user} />}
      {t.detailAddon === "employee" && <PaySchedulePanel employeeId={recordId} user={user} />}
      {t.detailAddon === "employee" && <PayRatePanel employeeId={recordId} user={user} />}
      {t.detailAddon === "employee" && <WorkTripsPanel employeeId={recordId} user={user} />}
      {t.detailAddon === "product" && <StockLevels productId={recordId} user={user} />}
      <div className="order-3 mt-6 flex flex-col gap-3 xl:mt-0">
        {messages && (messages.templates.length > 0 || messages.canLog) && (
          <Section id="message" {...sectionStyle("message")} title={client === "projects" ? tr("Contact the client") : tr("Contact")} open>
            <MessagePanel data={messages} projectId={client === "projects" ? recordId : null} />
          </Section>
        )}
        {portal && (portal.canEdit || portal.access.length > 0) && (
          <Section id="portal" {...sectionStyle("portal")} title={tr("Customer portal")} count={portal.access.length} open={portal.access.length > 0}>
            <PortalPanel projectId={recordId} data={portal} />
          </Section>
        )}
        {timeline && (
          <Section id="timeline" {...sectionStyle("timeline")} title={tr("Timeline")} count={timeline.length} open={timeline.length > 0}>
            <Timeline items={timeline} canEdit={client === "projects" && canModify} />
          </Section>
        )}
        {subLists.filter((s) => s.table.name !== "project_requests").map((s) => (
          <Section key={s.table.name} {...sectionStyle("sublist")} title={s.table.label} count={s.rows.length} open>
            <SubListTable list={s} baseHref={recordHref(t, recordId)} />
          </Section>
        ))}
        {related.length > 0 && (
          <Section title={tr("Related records")} {...sectionStyle("related")} count={related.reduce((n, r) => n + r.count, 0)} open>
            <RelatedList items={related} />
          </Section>
        )}
        <Section id="checklist" {...sectionStyle("checklist")} title={tr("Checklist")} count={checklist.filter((c) => !c.completed_at).length} open={checklist.some((c) => !c.completed_at)}>
          <ChecklistPanel
            table={t.name}
            id={recordId}
            people={people}
            items={checklist.map((c) => ({ ...c, canDelete: c.created_by === user.id || canModify }))}
          />
        </Section>
        <OpenFromLink />
        {may.activity_history_view && (
          <Section id="notes" {...sectionStyle("notes")} title={tr("Notes")} count={notes.length}>
            <NotesPanel
              table={t.name}
              id={recordId}
              canAdd={may.activity_history_add}
              people={people}
              meId={user.id}
              notes={notes.map((n) => ({ ...n, canDelete: may.notes_allow_delete || (n.created_by === user.id && may.notes_allow_delete_of_my_notes) }))}
            />
          </Section>
        )}
        {may.files_view_files_pod && (
          <Section title={tr("Files")} {...sectionStyle("files")} count={podFiles.length}>
            <FilesPod table={t.name} id={recordId} files={podFiles} canAdd={may.files_add_new} canRemove={may.files_allow_delete} />
          </Section>
        )}
        {may.audit_log && (
          <Section title={tr("History")} {...sectionStyle("history")} count={history.length}>
            <HistoryList table={t} entries={history} recordId={recordId} canUndo={canEdit} />
          </Section>
        )}
      </div>
      </div>

      <div className="contents xl:col-start-1 xl:row-start-1 xl:block">
      <div className="order-2">
      {/* Phones: the toolbar sits above the fields. Wide screens: above both columns, so the two columns start level (Fred 2026-12-29). */}
      <div className="xl:hidden">{toolbar}</div>

      <dl className="divide-y overflow-hidden rounded-2xl border bg-card shadow-card xl:grid xl:grid-cols-2 xl:divide-y-0">
        {fields.map((f) => (
          <Fragment key={f.name}>
            {f.heading && <FieldHeading>{f.heading}</FieldHeading>}
            <div className={cn("grid gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4 xl:border-b", WIDE_TYPES.has(f.type) && "xl:col-span-2")}>
              <dt className="text-sm text-muted-foreground">{f.label}</dt>
              <dd className="min-w-0 text-sm break-words sm:col-span-2">
                <DetailValue field={f} value={f.type === "computed" ? computed[f.name] : values[f.name]} labels={labels[f.name] ?? {}} log={{ table: t.name, id: recordId, field: f.name }} />
              </dd>
            </div>
          </Fragment>
        ))}
      </dl>
      {/* SD-a: System Credentials and Details, one card per system, right under the fields. */}
      {t.name === "projects" && <SystemDetails projectId={recordId} user={user} legacyText={typeof values.system_credentials === "string" ? values.system_credentials : null} />}
      {/* PU-a: the materials pick list, under the fields (left column). */}
      {t.detailAddon === "project" && <MaterialsCard projectId={recordId} user={user} />}
      {/* Fred 2026-12-01: the AI notes, equipment, requests and finance read under the fields, with the materials. */}
      {t.detailAddon === "project" && (
        <div className="mt-4">
          <SiteHistory projectId={recordId} user={user} />
          <ReportOverview projectId={recordId} user={user} />
          <ProjectEquipment projectId={recordId} user={user} />
          <RequestsPanel projectId={recordId} user={user} />
          <PendingItems projectId={recordId} user={user} />
          <MaintenancePlan projectId={recordId} user={user} />
          <FinanceCard projectId={recordId} user={user} />
        </div>
      )}
      </div>
      </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {tr("Created {when}", { when: formatDateTime(String(row.created_at)) })}
        {row.created_by ? ` ${tr("by {who}", { who: names.get(row.created_by as string) ?? tr("someone") })}` : ""} · {tr("Modified {when}", { when: formatDateTime(String(row.updated_at)) })}
        {row.updated_by ? ` ${tr("by {who}", { who: names.get(row.updated_by as string) ?? tr("someone") })}` : ""}
      </p>
    </div>
  );
}

/** Field types that take the whole row when the fields sit in two columns (wide screens). */
const WIDE_TYPES = new Set<FieldDef["type"]>(["textarea", "richtext", "file", "image", "signature", "address"]);

const isBlank = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

/** Computed fields: Projects › Approved / Invoiced / Paid (SPEC §2.3) and Visits (SPEC §9.1 F9-d). */
async function computedValues(t: TableDef, id: number): Promise<Values> {
  const comps = t.fields.filter((f) => f.type === "computed");
  if (!comps.length) return {};
  const db = await recordsDb();
  const out: Values = {};
  const needsFin = comps.some((f) => f.computed?.kind === "sum" || f.computed?.kind === "payment_status");
  if (needsFin) {
    const { data } = await db.rpc("project_financials", { p_project_ids: [id] });
    const fin = ((data as FinRow[] | null) ?? [])[0];
    if (fin) Object.assign(out, { approved_amount: fin.approved_amount, invoiced_amount: fin.invoiced_amount, paid_amount: fin.paid_amount });
    // FIN-c: Financial Status on read (Paid → Delinquent → Past Due → Current), with the grace days from Admin.
    for (const f of comps.filter((x) => x.computed?.kind === "payment_status")) out[f.name] = fin ? financialStatus(fin, (await loadFinanceSettings(db)).grace_days, todayET()) : "No data";
  }
  const days = comps.filter((f) => f.computed?.kind === "visit_days");
  if (days.length) {
    const { data } = await db.rpc("project_visit_days", { p_project_ids: [id] });
    for (const f of days) out[f.name] = ((data as { visit_days: number }[] | null) ?? [])[0]?.visit_days ?? 0;
  }
  // FIN-a: a Payment's order within its project by date.
  const pno = comps.filter((f) => f.computed?.kind === "payment_no");
  if (pno.length && t.name === "transactions") {
    const { data: me } = await db.from("transactions").select("project_id, type").eq("id", id).maybeSingle();
    const row = me as { project_id: number | null; type: string | null } | null;
    if (row?.project_id && row.type === "Payment") {
      const { data: all } = await db.from("transactions").select("id, date").eq("project_id", row.project_id).eq("type", "Payment").eq("payment_type", "Apply to Project").is("deleted_at", null);
      const k = paymentNumbers((all ?? []) as { id: number; date: string | null }[]).get(id);
      for (const f of pno) out[f.name] = k ? ordinal(k) : null;
    }
  }
  return out;
}

function DetailValue({ field: f, value, labels, log }: { field: FieldDef; value: unknown; labels: Record<string, string>; log: { table: string; id: number; field: string } }) {
  const none = <span className="text-muted-foreground">—</span>;

  if (f.type === "computed" && f.computed?.kind === "payment_status") return <PaymentStatusBadge status={String(value ?? "No data")} />;
  if (f.type === "computed" && f.computed?.kind === "payment_no") return value ? <>{String(value)}</> : none;
  if (f.type === "computed") return <>{f.computed?.kind === "visit_days" ? Number(value ?? 0) : money.format(Number(value ?? 0))}</>;

  if (f.type === "file" || f.type === "image" || f.type === "signature") {
    const files = (value as FileItem[] | undefined) ?? [];
    if (!files.length) return none;
    return <FileGallery files={files} signature={f.type === "signature"} />;
  }

  if ((f.type === "lookup" || f.type === "group") && f.multiple) {
    const ids = (value as number[] | undefined) ?? [];
    if (!ids.length) return none;
    const target = f.type === "lookup" && f.lookup ? getTable(f.lookup.table) : undefined;
    return (
      <ul className="flex flex-wrap gap-1.5">
        {ids.map((x) => (
          <li key={x} className="rounded-full border px-2.5 py-0.5 text-xs">
            {target?.tab ? (
              <Link href={recordHref(target, x)} className="hover:underline">
                {labels[String(x)] ?? `#${x}`}
              </Link>
            ) : (
              (labels[String(x)] ?? `#${x}`)
            )}
          </li>
        ))}
      </ul>
    );
  }

  if (f.type === "lookup" || f.type === "user") {
    if (value === null || value === undefined) return none;
    const target = f.type === "lookup" && f.lookup ? getTable(f.lookup.table) : undefined;
    const href = target && (target.tab || target.module === "utility") ? recordHref(target, value as number) : undefined;
    return <FieldValue field={f} value={value} display={labels[String(value)]} href={href} />;
  }

  if (f.type === "richtext") {
    if (!value) return none;
    // Sanitised on save (lib/records/save.ts), so it is safe to render as HTML.
    return <div className="prose prose-sm max-w-none break-words [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: String(value) }} />;
  }

  if (f.type === "ssn" || f.type === "ein") {
    if (!value) return none;
    const d = String(value).replace(/\D/g, "");
    const formatted = f.type === "ssn" ? `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}` : `${d.slice(0, 2)}-${d.slice(2)}`;
    if (f.sensitive) return value === MASK ? <span className="tracking-widest">{MASK}</span> : <SensitiveValue value={formatted} log={log} />;
    return <>{formatted}</>;
  }

  if (f.sensitive && !f.shownInClear && typeof value === "string" && value && value !== MASK) return <SensitiveValue value={value} log={log} />;
  return <FieldValue field={f} value={value} />;
}
