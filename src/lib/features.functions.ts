/**
 * Phase 2C Plan Features server functions wrapper.
 * Public reads for plan features matrix and feature checks for businesses.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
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
