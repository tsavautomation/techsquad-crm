import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

// BK-a: app_settings 'backups'. The hour is Eastern; the restore list is the only gate on restoring
// (System Administrators do not bypass it: Fred 2026-10-14, "only fred can click a file to recover").
export const BackupSettingsSchema = z.object({
  hour: z.coerce.number().int().min(0).max(23).default(3),
  /** BK-d: a scheduled copy every this many days (1 = every night). */
  every_days: z.coerce.number().int().min(1).max(30).default(1),
  /** BK-d: how many complete scheduled copies stay in OneDrive; the oldest goes when a newer one is written. */
  keep_copies: z.coerce.number().int().min(2).max(90).default(10),
  restore_emails: z.array(z.string().email()).default(["fred@tsav.net"]),
});
export type BackupSettings = z.infer<typeof BackupSettingsSchema>;

export async function loadBackupSettings(db: SupabaseClient): Promise<BackupSettings> {
  const { data } = await db.from("app_settings").select("value").eq("key", "backups").maybeSingle();
  const parsed = BackupSettingsSchema.safeParse((data as { value?: unknown } | null)?.value ?? {});
  return parsed.success ? parsed.data : BackupSettingsSchema.parse({});
}

export const mayRestore = (settings: BackupSettings, email: string) => settings.restore_emails.map((e) => e.toLowerCase()).includes(email.toLowerCase());
