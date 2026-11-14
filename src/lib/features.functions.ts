/**
 * Phase 2C Plan Features server functions wrapper.
 * Public reads for plan features matrix and feature checks for businesses.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  canUse as canUseServer,
  getActivePlanForBusiness,
  getPlanFeaturesMatrix,
  limit as limitServer,
  type FeatureKey,
  type PlanFeatures,
  type PlanName,
} from "./features.server";

export type { FeatureKey, PlanFeatures, PlanName };

export const getPlanFeatures = createServerFn({ method: "GET" }).handler(
  async () => getPlanFeaturesMatrix(),
);

const checkFeatureSchema = z.object({
  businessId: z.string().uuid(),
  feature: z.string(),
});

export const checkCanUse = createServerFn({ method: "GET" })
  .validator((d) => checkFeatureSchema.parse(d))
  .handler(async ({ data }) => {
    const ok = await canUseServer(data.businessId, data.feature as FeatureKey);
    const plan = await getActivePlanForBusiness(data.businessId);
    return { canUse: ok, plan };
  });

export const checkLimit = createServerFn({ method: "GET" })
  .validator((d) => checkFeatureSchema.parse(d))
  .handler(async ({ data }) => {
    const val = await limitServer(data.businessId, data.feature as FeatureKey);
    const plan = await getActivePlanForBusiness(data.businessId);
    return { limit: val, plan };
  });

/**
 * Returns the highest active plan across all businesses owned by the
 * signed-in user. Used by the plan cards to show "Current plan" on the
 * correct tier instead of always assuming Free.
 */
export const getMyActivePlan = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: businesses, error } = await context.supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", context.userId);

    if (error || !businesses || businesses.length === 0) {
      return { plan: "free" as PlanName, hasBusiness: false };
    }

    const tierRank = (p: PlanName): number =>
      p === "blaze" ? 3 : p === "spark" ? 2 : p === "free" ? 1 : 0;

    let best: PlanName = "free";
    for (const b of businesses) {
      const p = await getActivePlanForBusiness(b.id, context.supabase);
      if (tierRank(p) > tierRank(best)) best = p;
    }
    return { plan: best, hasBusiness: true };
  });
