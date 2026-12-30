import { Bell, Cctv, Cpu, Lightbulb, Music, Plug, StickyNote, Tv, UserRound, Wifi, type LucideIcon } from "lucide-react";
import type { Tone } from "@/components/ui/section-tone";
import type { SystemCategory } from "@/lib/systems/engine";

/** SD-a: the icon and colour of each system's card (staff project page and the customer's Passwords page). */
export const SYSTEM_STYLE: Record<SystemCategory, { icon: LucideIcon; tone: Tone }> = {
  control: { icon: Cpu, tone: "blue" },
  network: { icon: Wifi, tone: "teal" },
  cameras: { icon: Cctv, tone: "coral" },
  audio: { icon: Music, tone: "violet" },
  video: { icon: Tv, tone: "pink" },
  lighting: { icon: Lightbulb, tone: "amber" },
  power: { icon: Plug, tone: "green" },
  access: { icon: Bell, tone: "red" },
  accounts: { icon: UserRound, tone: "slate" },
  other: { icon: StickyNote, tone: "slate" },
};
