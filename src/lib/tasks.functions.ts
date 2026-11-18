import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  getCustomerTasksServer,
  getBusinessTasksServer,
  getAdminTasksServer,
  type DashboardTasksResult,
} from "./tasks.server";

export type { DashboardTaskItem, DashboardTasksResult } from "./tasks.server";

export const getCustomerTasks = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ userId: z.string() }).parse(d))
  .handler(async ({ data }): Promise<DashboardTasksResult> => {
    return getCustomerTasksServer(data.userId);
  });

export const getBusinessTasks = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        userId: z.string(),
        businessId: z.string().nullable().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<DashboardTasksResult> => {
    return getBusinessTasksServer(data.userId, data.businessId);
  });

export const getAdminTasks = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ userId: z.string() }).parse(d))
  .handler(async ({ data }): Promise<DashboardTasksResult> => {
    return getAdminTasksServer(data.userId);
  });
