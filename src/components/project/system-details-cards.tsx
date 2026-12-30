"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { SYSTEM_STYLE } from "@/components/project/system-style";
import { SectionIcon, TONE } from "@/components/ui/section-tone";
import { linkify } from "@/components/records/text-lines";
import { removeSystemItemAction, saveSystemItemAction } from "@/lib/systems/actions";
import { brandsOf, groupItems, SYSTEM_CATEGORIES, SYSTEM_LABEL, type ItemFields, type SystemCategory, type SystemItem } from "@/lib/systems/engine";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";

// SD-a System Credentials and Details: one card per system, one row per item. Shown in clear to whoever can open
// the project (F17-c: technicians look these up in the field); people who may edit projects add, change and remove
// rows right here.

const FOLD = 8;
const BLANK: ItemFields = { category: "control", brand: null, label: "", address: null, port: null, username: null, secret: null, notes: null };

export function SystemDetailsCards({ projectId, items, canEdit }: { projectId: number; items: SystemItem[]; canEdit: boolean }) {
  const t = useT();
  // "new" = the form for a new row (in the system named); a number = the row being changed.
  const [editing, setEditing] = useState<number | { category: SystemCategory } | null>(null);
  // A long card (a 48-port switch map) shows its first rows; the rest open with one tap.
  const [open, setOpen] = useState<Set<string>>(new Set());
  const groups = groupItems(items);
  const adding = editing !== null && typeof editing === "object" ? editing.category : null;

  return (
    <div>
      {groups.length === 0 && !adding && <p className="text-sm text-text-2">{t("Nothing here yet.")}</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {groups.map((g) => {
          const style = SYSTEM_STYLE[g.category];
          return (
            <div key={g.category} className={cn("overflow-hidden rounded-xl border", TONE[style.tone].border)}>
              <div className={cn("flex min-h-11 flex-wrap items-center gap-2 px-3 py-1.5", TONE[style.tone].head)}>
                <SectionIcon icon={style.icon} tone={style.tone} />
                <h3 className="text-sm font-semibold">{t(SYSTEM_LABEL[g.category])}</h3>
                <span className="ml-auto flex flex-wrap items-center justify-end gap-1">
                  {brandsOf(g.items).map((b) => (
                    <span key={b} className={cn("rounded-full border bg-card px-2 py-0.5 text-[11px] font-semibold", TONE[style.tone].border, TONE[style.tone].text)}>
                      {b}
                    </span>
                  ))}
                  {canEdit && (
                    <button type="button" aria-label={t("Add to {system}", { system: t(SYSTEM_LABEL[g.category]) })} title={t("Add")} onClick={() => setEditing({ category: g.category })} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-card/70">
                      <Plus className="size-4" aria-hidden />
                    </button>
                  )}
                </span>
              </div>
              <ul className="divide-y">
                {(open.has(g.category) || g.items.length <= FOLD + 2 ? g.items : g.items.slice(0, FOLD)).map((i) =>
                  editing === i.id ? (
                    <li key={i.id} className="p-3">
                      <ItemForm projectId={projectId} id={i.id} initial={i} onDone={() => setEditing(null)} />
                    </li>
                  ) : (
                    <ItemRow key={i.id} item={i} cardBrand={brandsOf(g.items)[0]} onEdit={canEdit ? () => setEditing(i.id) : undefined} />
                  ),
                )}
                {g.items.length > FOLD + 2 && (
                  <li>
                    <button
                      type="button"
                      aria-expanded={open.has(g.category)}
                      onClick={() => setOpen((old) => { const next = new Set(old); if (!next.delete(g.category)) next.add(g.category); return next; })}
                      className={cn("flex min-h-11 w-full items-center justify-center px-3 text-xs font-semibold hover:bg-muted", TONE[style.tone].text)}
                    >
                      {open.has(g.category) ? t("Show fewer") : t("Show all {n}", { n: g.items.length })}
                    </button>
                  </li>
                )}
                {adding === g.category && (
                  <li className="p-3">
                    <ItemForm projectId={projectId} id={null} initial={{ ...BLANK, category: g.category }} onDone={() => setEditing(null)} />
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
      {adding && !groups.some((g) => g.category === adding) && (
        <div className="mt-3 rounded-xl border p-3">
          <ItemForm projectId={projectId} id={null} initial={{ ...BLANK, category: adding }} onDone={() => setEditing(null)} />
        </div>
      )}
      {canEdit && !adding && (
        <button type="button" onClick={() => setEditing({ category: "control" })} className="mt-3 inline-flex h-11 items-center gap-1.5 rounded-[10px] border px-4 text-sm font-medium hover:bg-muted">
          <Plus className="size-4" aria-hidden /> {t("Add an item")}
        </button>
      )}
    </div>
  );
}

function ItemRow({ item: i, cardBrand, onEdit }: { item: SystemItem; cardBrand?: string; onEdit?: () => void }) {
  const t = useT();
  const where = [i.address, i.port].filter(Boolean).join(i.address && i.port && /^\d+$/.test(i.port) ? " : " : " · ");
  return (
    <li className="grid grid-cols-[minmax(0,30%)_minmax(0,1fr)_auto] items-start gap-x-3 px-3 py-2 text-sm">
      <div className="min-w-0 break-words text-muted-foreground">
        {i.label}
        {i.brand && i.brand !== cardBrand && <span className="block text-[11px]">{i.brand}</span>}
      </div>
      <div className="min-w-0 space-y-0.5 break-words">
        {where && <Value text={where} mono copy={i.address ?? undefined} label={t("Copy the address")} />}
        {i.username && <Value text={i.username} copy={i.username} label={t("Copy the login")} />}
        {i.secret && <Value text={i.secret} mono strong copy={i.secret} label={t("Copy the password")} />}
        {i.notes && <div className="whitespace-pre-wrap text-foreground/80">{linkify(i.notes)}</div>}
      </div>
      {onEdit ? (
        <button type="button" onClick={onEdit} aria-label={t("Edit {name}", { name: i.label })} title={t("Edit")} className="-mr-1 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
          <Pencil className="size-3.5" aria-hidden />
        </button>
      ) : (
        <span />
      )}
    </li>
  );
}

function Value({ text, mono, strong, copy, label }: { text: string; mono?: boolean; strong?: boolean; copy?: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(copy ?? text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (http, old browser): the value is on screen to type.
    }
  };
  return (
    <div className="flex items-start gap-1">
      <span className={cn("min-w-0 [overflow-wrap:anywhere] select-all", mono && "font-mono text-[13px]", strong && "font-semibold")}>{text}</span>
      {copy && (
        <button type="button" onClick={doCopy} aria-label={label} title={label} className="-my-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
          {copied ? <Check className="size-3.5 text-ok-fg" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
        </button>
      )}
    </div>
  );
}

const INPUT = "h-11 w-full rounded-[10px] border bg-background px-3 text-base";

function ItemForm({ projectId, id, initial, onDone }: { projectId: number; id: number | null; initial: ItemFields; onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const [v, setV] = useState<ItemFields>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof ItemFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((old) => ({ ...old, [k]: e.target.value }));
  const field = (k: "brand" | "label" | "address" | "port" | "username" | "secret", label: string, placeholder?: string) => (
    <label className="block text-xs font-medium text-muted-foreground">
      {label}
      <input className={cn(INPUT, "mt-1 text-foreground", (k === "secret" || k === "address" || k === "port") && "font-mono")} value={v[k] ?? ""} onChange={set(k)} placeholder={placeholder} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
    </label>
  );
  const finish = (r: { ok: true } | { ok: false; message: string }) => {
    if (!r.ok) return setError(r.message);
    onDone();
    router.refresh();
  };
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => finish(await saveSystemItemAction(projectId, id, v)));
      }}
    >
      <label className="block text-xs font-medium text-muted-foreground">
        {t("System")}
        <select className={cn(INPUT, "mt-1 text-foreground")} value={v.category} onChange={set("category")}>
          {SYSTEM_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(SYSTEM_LABEL[c])}
            </option>
          ))}
        </select>
      </label>
      {field("brand", t("Brand"), "Crestron, Sonos, Araknis…")}
      {field("label", t("Item"), t("Processor, Wi-Fi, Outlet 3…"))}
      {field("address", t("IP, address or Wi-Fi name"))}
      {field("port", t("Port"))}
      {field("username", t("Login"))}
      {field("secret", t("Password or code"))}
      <label className="block text-xs font-medium text-muted-foreground sm:col-span-2">
        {t("Notes")}
        <textarea className="mt-1 min-h-20 w-full rounded-[10px] border bg-background px-3 py-2 text-base text-foreground" value={v.notes ?? ""} onChange={set("notes")} />
      </label>
      {error && <p className="rounded-[10px] bg-bad-bg px-3 py-2 text-sm text-bad-fg sm:col-span-2">{t(error)}</p>}
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex h-11 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} {t("Save")}
        </button>
        <button type="button" disabled={pending} onClick={onDone} className="inline-flex h-11 items-center rounded-[10px] border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50">
          {t("Cancel")}
        </button>
        {id !== null && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!window.confirm(t("Remove this item?"))) return;
              start(async () => finish(await removeSystemItemAction(projectId, id)));
            }}
            className="ml-auto inline-flex h-11 items-center gap-1.5 rounded-[10px] border px-4 text-sm font-medium text-bad-fg hover:bg-bad-bg disabled:opacity-50"
          >
            <Trash2 className="size-4" aria-hidden /> {t("Remove")}
          </button>
        )}
      </div>
    </form>
  );
}
