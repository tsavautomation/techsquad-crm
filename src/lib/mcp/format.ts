import { formatDate, formatDateTime } from "@/lib/dates";
import { isRowField, type Address } from "@/lib/records/values";
import type { FieldDef, TableDef } from "@/registry/types";

// CC-b Claude connector: how a record is put into words. Pure, so it is tested without a server.

/** The date a record is "of": its own date field when it has one, else the day it was entered. */
export function dateField(t: TableDef): { column: string; time: boolean } {
  const dates = t.fields.filter((f) => (f.type === "date" || f.type === "datetime") && isRowField(f) && !f.formHidden && !f.readOnly);
  const f = dates.find((d) => d.name === "date") ?? dates.find((d) => d.name === "starts_at") ?? dates.find((d) => d.required) ?? (t.name === "job_reports" ? dates[0] : undefined);
  return f ? { column: f.name, time: f.type === "datetime" } : { column: "created_at", time: true };
}

const FIELD_MAX = 1500;
const plain = (html: string) =>
  html
    .replace(/<(br|\/p|\/div|\/li|\/h\d)\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
const clip = (s: string) => (s.length > FIELD_MAX ? `${s.slice(0, FIELD_MAX)}… (cut: ${s.length - FIELD_MAX} more characters in the CRM)` : s);

/** One field as text, or "" when there is nothing to say. Sensitive values are never read out. */
export function fieldText(f: FieldDef, value: unknown, labels: Record<string, string> = {}): string {
  if (value === null || value === undefined || value === "" || value === false) return "";
  if (Array.isArray(value) && !value.length) return "";
  if (f.sensitive || f.type === "ssn" || f.type === "ein") return "on file (protected: open the CRM to see it)";
  const opt = (v: unknown) => f.options?.find((o) => o.value === v)?.label ?? String(v);
  switch (f.type) {
    case "boolean":
      return "Yes";
    case "date":
      return formatDate(String(value));
    case "datetime":
      return formatDateTime(String(value));
    case "money":
      return `$${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    case "select":
    case "radio":
      return opt(value);
    case "checkboxes":
      return (Array.isArray(value) ? value : [value]).map(opt).join(", ");
    case "address": {
      const a = value as Address;
      return [a.street, a.address_2, a.city, a.state, a.zip].filter(Boolean).join(", ");
    }
    case "lookup":
    case "user":
    case "group":
      return (Array.isArray(value) ? value : [value]).map((v) => labels[String(v)] ?? `#${v}`).join(", ");
    case "richtext":
      return clip(plain(String(value)));
    default:
      return clip(typeof value === "object" ? JSON.stringify(value) : String(value).trim());
  }
}
