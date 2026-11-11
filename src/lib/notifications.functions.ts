/**
 * Phase 9 notifications server functions (thin wrappers).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  fetchMyNotifications,
  markNotificationRead,
  markAllRead,
  setEmailPrefs,
  type NotificationRow,
} from "./notifications.server";

export type { NotificationRow };

export const getMyNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return fetchMyNotifications(context.userId);
  });

const readSchema = z.object({ id: z.string().uuid() });

export const markRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => readSchema.parse(d))
  .handler(async ({ context, data }) => {
    await markNotificationRead(context.userId, data.id);
    return { ok: true };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await markAllRead(context.userId);
    return { ok: true };
  });

const prefsSchema = z.object({
  prefs: z.record(z.string(), z.boolean()),
});

export const updateEmailPrefs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => prefsSchema.parse(d))
  .handler(async ({ context, data }) => {
    await setEmailPrefs(context.userId, data.prefs);
    return { ok: true };
  });
