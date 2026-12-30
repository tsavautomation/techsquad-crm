import {
  Boxes,
  Building2,
  ClipboardList,
  FileCheck2,
  FileClock,
  FolderOpen,
  Globe,
  HardHat,
  History,
  Info,
  KeyRound,
  Landmark,
  Link2,
  List,
  ListChecks,
  Mail,
  Paperclip,
  ShieldCheck,
  StickyNote,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// One icon and one colour per section, so a long record page can be scanned at a glance (Fred 2026-12-29:
// "it looks confusing, maybe use different colors and icons for the different sections"). The colours are the
// --tone-* tokens of globals.css; every class below is a full literal so Tailwind sees it.

export type Tone = "blue" | "teal" | "coral" | "violet" | "pink" | "amber" | "green" | "slate" | "red";

export const TONE: Record<Tone, { chip: string; head: string; text: string; border: string }> = {
  blue: { chip: "bg-tone-blue text-white", head: "bg-tone-blue-bg text-tone-blue-fg", text: "text-tone-blue-fg", border: "border-tone-blue/30" },
  teal: { chip: "bg-tone-teal text-white", head: "bg-tone-teal-bg text-tone-teal-fg", text: "text-tone-teal-fg", border: "border-tone-teal/30" },
  coral: { chip: "bg-tone-coral text-white", head: "bg-tone-coral-bg text-tone-coral-fg", text: "text-tone-coral-fg", border: "border-tone-coral/30" },
  violet: { chip: "bg-tone-violet text-white", head: "bg-tone-violet-bg text-tone-violet-fg", text: "text-tone-violet-fg", border: "border-tone-violet/30" },
  pink: { chip: "bg-tone-pink text-white", head: "bg-tone-pink-bg text-tone-pink-fg", text: "text-tone-pink-fg", border: "border-tone-pink/30" },
  amber: { chip: "bg-tone-amber text-white", head: "bg-tone-amber-bg text-tone-amber-fg", text: "text-tone-amber-fg", border: "border-tone-amber/30" },
  green: { chip: "bg-tone-green text-white", head: "bg-tone-green-bg text-tone-green-fg", text: "text-tone-green-fg", border: "border-tone-green/30" },
  slate: { chip: "bg-tone-slate text-white", head: "bg-tone-slate-bg text-tone-slate-fg", text: "text-tone-slate-fg", border: "border-tone-slate/30" },
  red: { chip: "bg-tone-red text-white", head: "bg-tone-red-bg text-tone-red-fg", text: "text-tone-red-fg", border: "border-tone-red/30" },
};

/** The section's icon in a small coloured tile (28 px). Decorative: the title beside it says the same. */
export function SectionIcon({ icon: Icon, tone, className }: { icon: LucideIcon; tone: Tone; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-lg", TONE[tone].chip, className)}>
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

/** A card title with its icon tile. `data-tone` tints the card's title band (globals.css). */
export function SectionTitle({ icon, tone, children, className }: { icon: LucideIcon; tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <h2 data-tone={tone} className={cn("flex items-center gap-2 text-[15px] font-semibold tracking-tight", className)}>
      <SectionIcon icon={icon} tone={tone} />
      {children}
    </h2>
  );
}

// ---------------------------------------------------------------- record page accordions

const SECTION_STYLE: Record<string, { icon: LucideIcon; tone: Tone }> = {
  message: { icon: Mail, tone: "blue" },
  portal: { icon: Globe, tone: "teal" },
  timeline: { icon: History, tone: "violet" },
  related: { icon: Link2, tone: "slate" },
  checklist: { icon: ListChecks, tone: "coral" },
  notes: { icon: StickyNote, tone: "amber" },
  files: { icon: Paperclip, tone: "slate" },
  history: { icon: FileClock, tone: "slate" },
  sublist: { icon: List, tone: "blue" },
};

/** Icon and tone of a record page accordion: message, portal, timeline, related, checklist, notes, files, history; "sublist" for sub-lists. */
export function sectionStyle(key: string): { icon: LucideIcon; tone: Tone } | undefined {
  return Object.hasOwn(SECTION_STYLE, key) ? SECTION_STYLE[key] : undefined;
}

// ---------------------------------------------------------------- field-group headings

// First match wins. The heading may arrive translated, so each entry also carries the Portuguese stems;
// anything unknown gets the neutral style.
const HEADING_STYLES: { match: RegExp; icon: LucideIcon; tone: Tone }[] = [
  { match: /financ|payment|billing|invoice|purchase|commission|pagament|fatura|compra|comiss/, icon: Landmark, tone: "green" },
  { match: /system|password|network|credential|login|sistema|senha|rede/, icon: KeyRound, tone: "blue" },
  { match: /permit|insurance|licen|alvar|seguro/, icon: FileCheck2, tone: "amber" },
  { match: /designer|contractor|builder|architect|field work|empreiteir|construtor|arquitet|trabalho de campo/, icon: HardHat, tone: "coral" },
  { match: /maintenance|warranty|manuten|garantia/, icon: ShieldCheck, tone: "green" },
  { match: /equipment|material|equipamento/, icon: Boxes, tone: "teal" },
  { match: /report|relat[oó]rio/, icon: ClipboardList, tone: "blue" },
  { match: /individual|organization|contact|owner|referral|people|pessoas|indiv[ií]duo|organiza|contato|propriet|indica/, icon: Users, tone: "teal" },
  { match: /address|office|front desk|building|endere|escrit|recep|pr[eé]dio/, icon: Building2, tone: "teal" },
  { match: /file|plans|photo|document|arquivo|planta|foto|documento/, icon: FolderOpen, tone: "slate" },
];

function headingStyle(text: string): { icon: LucideIcon; tone: Tone } {
  const s = text.toLowerCase();
  return HEADING_STYLES.find((h) => h.match.test(s)) ?? { icon: Info, tone: "slate" };
}

/** The heading of a group of fields inside a record's field list, with an icon and tone picked from its text. */
export function FieldHeading({ children }: { children: string }) {
  const { icon: Icon, tone } = headingStyle(children);
  return (
    <h2 data-tone={tone} className={cn("flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide uppercase xl:col-span-2 xl:border-b", TONE[tone].head)}>
      <Icon className="size-4 shrink-0" aria-hidden />
      {children}
    </h2>
  );
}
