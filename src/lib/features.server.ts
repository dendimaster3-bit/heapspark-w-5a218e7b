/**
 * Phase 2C Plan Features server-side helpers.
 * Defines the PlanFeature matrix, canUse(business, feature), limit(business, feature),
 * and helpers to look up active memberships and plan feature settings.
 * Per rules: handlers/helpers live in *.server.ts, createServerFn wrappers in *.functions.ts.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type PlanName = "free" | "basic" | "pro" | "premium";

export interface PlanFeatures {
  photo_limit: number;
  can_reply: boolean;
  review_stand: boolean;
  widget_tabs: number;
  widget_branding_removable: boolean;
  widget_domains: number;
  public_roadmap: boolean;
  jobs: boolean;
  featured_jobs_days: number;
  review_insights: boolean;
  search_boost: boolean;
  ad_discount_pct: number;
  featured_business_included: boolean;
  launch_credits_per_year: number;
  audit_credits_per_year: number;
  sale_discount_pct: number;
  max_branches: number;
  staff_logins: number;
  showcase_layouts: number;
  showcase_count: number;
  showcase_max_picks: number;
}

export type FeatureKey = keyof PlanFeatures;

/** Default fallback matrix if settings row is unpopulated. */
export const DEFAULT_PLAN_FEATURES: Record<PlanName, PlanFeatures> = {
  free: {
    photo_limit: 3,
    can_reply: false,
    review_stand: false,
    widget_tabs: 1,
    widget_branding_removable: false,
    widget_domains: 0,
    public_roadmap: false,
    jobs: false,
    featured_jobs_days: 0,
    review_insights: false,
    search_boost: false,
    ad_discount_pct: 0,
    featured_business_included: false,
    launch_credits_per_year: 0,
    audit_credits_per_year: 0,
    sale_discount_pct: 0,
    max_branches: 0,
    staff_logins: 0,
    showcase_layouts: 1,
    showcase_count: 3,
    showcase_max_picks: 3,
  },
  basic: {
    photo_limit: 6,
    can_reply: true,
    review_stand: true,
    widget_tabs: 2,
    widget_branding_removable: false,
    widget_domains: 0,
    public_roadmap: false,
    jobs: true,
    featured_jobs_days: 0,
    review_insights: false,
    search_boost: false,
    ad_discount_pct: 0,
    featured_business_included: false,
    launch_credits_per_year: 0,
    audit_credits_per_year: 0,
    sale_discount_pct: 0,
    max_branches: 0,
    staff_logins: 0,
    showcase_layouts: 1,
    showcase_count: 6,
    showcase_max_picks: 6,
  },
  pro: {
    photo_limit: 12,
    can_reply: true,
    review_stand: true,
    widget_tabs: 4,
    widget_branding_removable: true,
    widget_domains: 1,
    public_roadmap: true,
    jobs: true,
    featured_jobs_days: 7,
    review_insights: true,
    search_boost: true,
    ad_discount_pct: 20,
    featured_business_included: false,
    launch_credits_per_year: 0,
    audit_credits_per_year: 0,
    sale_discount_pct: 0,
    max_branches: 1,
    staff_logins: 1,
    showcase_layouts: 3,
    showcase_count: 12,
    showcase_max_picks: 9,
  },
  premium: {
    photo_limit: 24,
    can_reply: true,
    review_stand: true,
    widget_tabs: 8,
    widget_branding_removable: true,
    widget_domains: 5,
    public_roadmap: true,
    jobs: true,
    featured_jobs_days: 14,
    review_insights: true,
    search_boost: true,
    ad_discount_pct: 20,
    featured_business_included: true,
    launch_credits_per_year: 1,
    audit_credits_per_year: 1,
    sale_discount_pct: 50,
    max_branches: 3,
    staff_logins: 3,
    showcase_layouts: 6,
    showcase_count: 24,
    showcase_max_picks: 12,
  },
};

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Read the plan_features JSON from settings (id=1). */
export async function getPlanFeaturesMatrix(): Promise<
  Record<PlanName, PlanFeatures>
> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("settings")
    .select("plan_features")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data || !data.plan_features) {
    return DEFAULT_PLAN_FEATURES;
  }
  return (
    (data.plan_features as unknown as Record<PlanName, PlanFeatures>) ??
    DEFAULT_PLAN_FEATURES
  );
}

/** Lookup active membership plan for a business. Returns 'free' if no active unexpired membership. */
export async function getActivePlanForBusiness(
  businessId: string,
): Promise<PlanName> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("plan, expires_at, status")
    .eq("business_id", businessId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return "free";

  if (data.expires_at) {
    const expired = new Date(data.expires_at).getTime() < Date.now();
    if (expired) return "free";
  }

  const p = (data.plan ?? "free").toLowerCase() as PlanName;
  if (["free", "basic", "pro", "premium"].includes(p)) return p;
  return "free";
}

/** Check if a business can use a boolean feature. */
export async function canUse(
  businessId: string,
  feature: FeatureKey,
): Promise<boolean> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForBusiness(businessId);
  const val = matrix[plan]?.[feature];
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val > 0;
  return false;
}

/** Return the numeric limit for a business feature. */
export async function limit(
  businessId: string,
  feature: FeatureKey,
): Promise<number> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForBusiness(businessId);
  const val = matrix[plan]?.[feature];
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? 1 : 0;
  return 0;
}
