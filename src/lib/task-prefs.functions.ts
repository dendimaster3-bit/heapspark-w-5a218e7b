import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type TaskSnooze = {
  taskId: string;
  snoozedUntil: string | null;
  dismissed: boolean;
};

export type TaskStats = {
  lastTotal: number;
  completedCount: number;
};

/**
 * Fetch the caller's task snoozes and completion stats.
 */
export const getTaskPrefs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(
    async ({
      context,
    }): Promise<{ snoozes: TaskSnooze[]; stats: TaskStats }> => {
      const [snoozeRes, statsRes] = await Promise.all([
        context.supabase
          .from("task_snoozes")
          .select("task_id, snoozed_until, dismissed")
          .eq("user_id", context.userId),
        context.supabase
          .from("task_stats")
          .select("last_total, completed_count")
          .eq("user_id", context.userId)
          .maybeSingle(),
      ]);

      const snoozes: TaskSnooze[] = (snoozeRes.data ?? []).map((r) => ({
        taskId: r.task_id as string,
        snoozedUntil: (r.snoozed_until as string | null) ?? null,
        dismissed: (r.dismissed as boolean) ?? false,
      }));

      const stats: TaskStats = {
        lastTotal: (statsRes.data?.last_total as number | undefined) ?? 0,
        completedCount:
          (statsRes.data?.completed_count as number | undefined) ?? 0,
      };

      return { snoozes, stats };
    },
  );

const snoozeSchema = z.object({
  taskId: z.string().min(1).max(80),
  hours: z.number().int().min(1).max(168).optional(),
  dismiss: z.boolean().optional(),
});

/**
 * Snooze a task for N hours, or dismiss it entirely.
 */
export const snoozeTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => snoozeSchema.parse(d))
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const dismissed = data.dismiss === true;
    const snoozedUntil = dismissed
      ? null
      : data.hours
        ? new Date(Date.now() + data.hours * 3600_000).toISOString()
        : null;

    const { error } = await context.supabase.from("task_snoozes").upsert(
      {
        user_id: context.userId,
        task_id: data.taskId,
        snoozed_until: snoozedUntil,
        dismissed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,task_id" },
    );
    if (error) throw new Error(`Failed to snooze task: ${error.message}`);
    return { ok: true };
  });

/**
 * Restore a snoozed or dismissed task.
 */
export const restoreTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ taskId: z.string().min(1).max(80) }).parse(d))
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const { error } = await context.supabase
      .from("task_snoozes")
      .delete()
      .eq("user_id", context.userId)
      .eq("task_id", data.taskId);
    if (error) throw new Error(`Failed to restore task: ${error.message}`);
    return { ok: true };
  });

const recordSchema = z.object({
  currentTotal: z.number().int().min(0),
});

/**
 * Record the current open-task total. When the total drops below the last
 * recorded total, the difference is added to the user's completed-task
 * counter (used for achievement badges). Idempotent and safe to call on
 * every dashboard load.
 */
export const recordTaskTotal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => recordSchema.parse(d))
  .handler(async ({ context, data }): Promise<TaskStats> => {
    const { data: existing } = await context.supabase
      .from("task_stats")
      .select("last_total, completed_count")
      .eq("user_id", context.userId)
      .maybeSingle();

    const lastTotal = (existing?.last_total as number | undefined) ?? 0;
    const completedCount =
      (existing?.completed_count as number | undefined) ?? 0;

    let newCompleted = completedCount;
    if (data.currentTotal < lastTotal) {
      newCompleted = completedCount + (lastTotal - data.currentTotal);
    }

    const { error } = await context.supabase.from("task_stats").upsert(
      {
        user_id: context.userId,
        last_total: data.currentTotal,
        completed_count: newCompleted,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (error) throw new Error(`Failed to record task stats: ${error.message}`);

    return { lastTotal: data.currentTotal, completedCount: newCompleted };
  });
