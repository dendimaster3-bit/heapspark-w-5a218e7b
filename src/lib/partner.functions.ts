import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { PartnerApplicationInput, BarterDealInput } from "./partner.types";
import {
  getPartnerProgramOverviewServer,
  submitPartnerApplicationServer,
  submitBarterDealServer,
  getPartnerAdminDataServer,
  approvePartnerApplicationServer,
  waitlistPartnerApplicationServer,
  rejectPartnerApplicationServer,
  releasePartnerSlotServer,
  addSubcategoryServer,
  approveBarterDealServer,
  declineBarterDealServer,
  confirmBarterDeliveryServer,
} from "./partner.server";

export const getPartnerProgramOverview = createServerFn({
  method: "GET",
}).handler(async () => {
  return getPartnerProgramOverviewServer();
});

export const submitPartnerApplication = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) => d as PartnerApplicationInput & { userId?: string | null },
  )
  .handler(async ({ data }) => {
    const { userId, ...input } = data;
    return submitPartnerApplicationServer(input, userId ?? null);
  });

export const submitBarterDeal = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as BarterDealInput & { userId?: string | null })
  .handler(async ({ data }) => {
    const { userId, ...input } = data;
    return submitBarterDealServer(input, userId ?? null);
  });

export const getPartnerAdminData = createServerFn({
  method: "GET",
}).handler(async () => {
  return getPartnerAdminDataServer();
});

export const approvePartnerApplication = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({ applicationId: z.string(), adminUserId: z.string().optional() })
      .parse(d),
  )
  .handler(async ({ data }) => {
    return approvePartnerApplicationServer(
      data.applicationId,
      data.adminUserId || "",
    );
  });

export const waitlistPartnerApplication = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ applicationId: z.string() }).parse(d))
  .handler(async ({ data }) => {
    return waitlistPartnerApplicationServer(data.applicationId);
  });

export const rejectPartnerApplication = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({ applicationId: z.string(), reason: z.string().optional() })
      .parse(d),
  )
  .handler(async ({ data }) => {
    return rejectPartnerApplicationServer(data.applicationId, data.reason);
  });

export const releasePartnerSlot = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ slotId: z.string() }).parse(d))
  .handler(async ({ data }) => {
    return releasePartnerSlotServer(data.slotId);
  });

export const addSubcategory = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ category_slug: z.string(), name: z.string().min(2) }).parse(d),
  )
  .handler(async ({ data }) => {
    return addSubcategoryServer(data);
  });

export const approveBarterDeal = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ dealId: z.string(), agreedValueRs: z.number().min(0) }).parse(d),
  )
  .handler(async ({ data }) => {
    return approveBarterDealServer(data.dealId, data.agreedValueRs);
  });

export const declineBarterDeal = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ dealId: z.string(), notes: z.string().optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    return declineBarterDealServer(data.dealId, data.notes);
  });

export const confirmBarterDelivery = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        deal_id: z.string(),
        period_label: z.string(),
        credit_rs: z.number().min(0),
        notes: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    return confirmBarterDeliveryServer(data);
  });
