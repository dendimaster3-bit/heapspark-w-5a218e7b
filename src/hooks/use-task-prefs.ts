import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback } from "react";
import {
  getTaskPrefs,
  snoozeTask,
  restoreTask,
  recordTaskTotal,
  type TaskSnooze,
  type TaskStats,
} from "@/lib/task-prefs.functions";

/**
 * Shared hook for dashboard task preferences: snoozes, dismissals and the
 * completed-task achievement counter. Used by Customer, Business and Admin
 * dashboards so the behaviour is identical everywhere.
 */
export function useTaskPrefs(queryKeyPrefix: string) {
  const fetchPrefs = useServerFn(getTaskPrefs);
  const snoozeFn = useServerFn(snoozeTask);
  const restoreFn = useServerFn(restoreTask);
  const recordFn = useServerFn(recordTaskTotal);
  const queryClient = useQueryClient();

  const prefsKey = [`${queryKeyPrefix}-task-prefs`];

  const { data: prefs, isLoading } = useQuery<{
    snoozes: TaskSnooze[];
    stats: TaskStats;
  }>({
    queryKey: prefsKey,
    queryFn: () => fetchPrefs(),
  });

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: prefsKey }),
    [queryClient, prefsKey],
  );

  const onSnooze = useCallback(
    async (taskId: string, hours: number) => {
      try {
        await snoozeFn({ data: { taskId, hours } });
        invalidate();
      } catch {
        /* toast handled in card */
      }
    },
    [snoozeFn, invalidate],
  );

  const onDismiss = useCallback(
    async (taskId: string) => {
      try {
        await snoozeFn({ data: { taskId, dismiss: true } });
        invalidate();
      } catch {
        /* no-op */
      }
    },
    [snoozeFn, invalidate],
  );

  const onRestore = useCallback(
    async (taskId: string) => {
      try {
        await restoreFn({ data: { taskId } });
        invalidate();
      } catch {
        /* no-op */
      }
    },
    [restoreFn, invalidate],
  );

  const onTotalChange = useCallback(
    async (total: number) => {
      try {
        await recordFn({ data: { currentTotal: total } });
        invalidate();
      } catch {
        /* no-op */
      }
    },
    [recordFn, invalidate],
  );

  return {
    snoozes: prefs?.snoozes ?? [],
    stats: prefs?.stats ?? { lastTotal: 0, completedCount: 0 },
    isLoading,
    onSnooze,
    onDismiss,
    onRestore,
    onTotalChange,
  };
}
