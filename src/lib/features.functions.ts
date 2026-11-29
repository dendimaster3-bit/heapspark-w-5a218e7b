/**
 * Phase 16: Plan features + subscription server function wrappers.
 * Thin wrappers only — all logic is in features.server.ts.
 */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  canUse as canUseServer,
  limit as limitServer,
  canUseUser as canUseUserServer,
  limitUser as limitUserServer,
  getActivePlanForUser,
  getActivePlanForBusiness,
  getAllPlans,
  getPlanFeaturesMatrix,
  createSubscription,
  activateSubscription,
  isLegacyMember,
  type FeatureKey,
  type PlanRow,
  type PlanName,
  type PlanFeatures,
} from "./features.server";

export type { PlanFeatures };

export const getPlanFeatures = createServerFn({ method: "GET" }).handler(
  async () => {
    return await getPlanFeaturesMatrix();
  },
);

export type { FeatureKey, PlanRow, PlanName };

export const getPlans = createServerFn({ method: "GET" }).handler(async () => {
  const plans = await getAllPlans();
  return plans as unknown as Array<{
    id: string;
    slug: string;
    name: string;
    price_yearly: number;
    sort_order: number;
    is_active: boolean;
  }>;
});

export const getMyActivePlan = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const plan = await getActivePlanForUser(context.userId);
    const legacy = await isLegacyMember(context.userId);
    return { plan, isLegacy: legacy.legacy, legacyPlanName: legacy.planName };
  });

export const checkCanUse = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: { businessId: string; feature: FeatureKey }) =>
      d as { businessId: string; feature: FeatureKey },
  )
  .handler(async ({ data }) => {
    return await canUseServer(data.businessId, data.feature);
  });

export const checkLimit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: { businessId: string; feature: FeatureKey }) =>
      d as { businessId: string; feature: FeatureKey },
  )
  .handler(async ({ data }) => {
    return await limitServer(data.businessId, data.feature);
  });

export const checkCanUseUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { feature: FeatureKey }) => d as { feature: FeatureKey })
  .handler(async ({ context, data }) => {
    return await canUseUserServer(context.userId, data.feature);
  });

export const checkLimitUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { feature: FeatureKey }) => d as { feature: FeatureKey })
  .handler(async ({ context, data }) => {
    return await limitUserServer(context.userId, data.feature);
  });

export const getActiveBusinessPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { businessId: string }) => d as { businessId: string })
  .handler(async ({ data }) => {
    return await getActivePlanForBusiness(data.businessId);
  });

export const createBusinessSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: { planSlug: string; businessId?: string; amountRs?: number }) =>
      d as { planSlug: string; businessId?: string; amountRs?: number },
  )
  .handler(async ({ context, data }) => {
    return await createSubscription(
      context.userId,
      data.planSlug,
      data.businessId,
      data.amountRs,
    );
  });

export const activateBusinessSubscription = createServerFn({ method: "POST" })
  .validator(
    (d: { subscriptionId: string; paymentRef: string }) =>
      d as { subscriptionId: string; paymentRef: string },
  )
  .handler(async ({ data }) => {
    await activateSubscription(data.subscriptionId, data.paymentRef);
    return { ok: true };
  });
