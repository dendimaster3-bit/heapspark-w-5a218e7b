/**
 * Phase 2C Plan Features server-side helpers.
 * Defines the PlanFeature matrix, canUse(business, feature), limit(business, feature),
 * and helpers to look up active memberships and plan feature settings.
 * Per rules: handlers/helpers live in *.server.ts, createServerFn wrappers in *.functions.ts.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type PlanName = "free" | "spark" | "blaze";

export interface PlanFeatures {
  photo_limit: number | null;
  can_reply: boolean;
  review_stand: boolean;
  widget_tabs: number | null;
  widget_branding_removable: boolean;
  widget_domains: number | null;
  public_roadmap: boolean;
  jobs: boolean;
  featured_jobs_days: number;
  review_insights: boolean;
  search_boost: boolean;
  ad_discount_pct: number;
  featured_business_included: boolean;
  launch_credits_per_year: number | null;
  audit_credits_per_year: number | null;
  sale_discount_pct: number;
  staff_logins: number | null;
  showcase_layouts: number;
  showcase_count: number;
  showcase_max_picks: number | null;
  business_limit: number | null;
  job_postings: number | null;
  sale_listings: number | null;
  launches: number | null;
  smart_website_included: boolean;
}

export type FeatureKey = keyof PlanFeatures;

/** Default fallback matrix if settings row is unpopulated. */
export const DEFAULT_PLAN_FEATURES: Record<PlanName, PlanFeatures> = {
  free: {
    photo_limit: 3,
    can_reply: false,
    review_stand: false,
    widget_tabs: 4,
    widget_branding_removable: false,
    widget_domains: 1,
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
    staff_logins: 0,
    showcase_layouts: 1,
    showcase_count: 3,
    showcase_max_picks: 3,
    business_limit: 1,
    job_postings: 1,
    sale_listings: 0,
    launches: 0,
    smart_website_included: false,
  },
  spark: {
    photo_limit: 6,
    can_reply: true,
    review_stand: true,
    widget_tabs: 4,
    widget_branding_removable: false,
    widget_domains: 1,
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
    staff_logins: 1,
    showcase_layouts: 2,
    showcase_count: 6,
    showcase_max_picks: 10,
    business_limit: 1,
    job_postings: 1,
    sale_listings: 2,
    launches: 0,
    smart_website_included: false,
  },
  blaze: {
    photo_limit: null,
    can_reply: true,
    review_stand: true,
    widget_tabs: null,
    widget_branding_removable: true,
    widget_domains: null,
    public_roadmap: true,
    jobs: true,
    featured_jobs_days: 14,
    review_insights: true,
    search_boost: true,
    ad_discount_pct: 20,
    featured_business_included: true,
    launch_credits_per_year: null,
    audit_credits_per_year: null,
    sale_discount_pct: 50,
    staff_logins: null,
    showcase_layouts: 6,
    showcase_count: 5,
    showcase_max_picks: null,
    business_limit: null,
    job_postings: null,
    sale_listings: null,
    launches: null,
    smart_website_included: true,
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

/**
 * Admin (service_role) client for server-side plan lookups. The memberships
 * table's anon RLS policy only exposes founding memberships, so the
 * publishable client returns 'free' for every normal paid Blaze/Spark
 * membership — which silently breaks canUse()/limit() for jobs, launches,
 * etc. Server-side feature checks must read through the admin client.
 */
async function makeAdminClient(): Promise<
  import("@supabase/supabase-js").SupabaseClient<Database>
> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient<Database>;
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

/**
 * Lookup active membership plan for a business. Returns 'free' if no active
 * unexpired membership. Accepts an optional caller-supplied client so the
 * authed context.supabase (RLS-scoped to the caller) can be used when
 * available; otherwise defaults to the admin (service_role) client, because
 * the publishable/anon client can only see founding memberships via RLS and
 * returns 'free' for normal paid memberships.
 */
export async function getActivePlanForBusiness(
  businessId: string,
  client?: import("@supabase/supabase-js").SupabaseClient,
): Promise<PlanName> {
  const supabase = client ?? (await makeAdminClient());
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

  // Legacy plans: basic → spark, pro/premium → blaze
  const raw = (data.plan ?? "free").toLowerCase();
  let p: PlanName = "free";
  if (raw === "spark" || raw === "basic") p = "spark";
  else if (raw === "blaze" || raw === "pro" || raw === "premium") p = "blaze";
  return p;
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
  if (val === null) return true; // null = unlimited
  return false;
}

/** Return the numeric limit for a business feature. null = unlimited (Infinity). */
export async function limit(
  businessId: string,
  feature: FeatureKey,
): Promise<number | null> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForBusiness(businessId);
  const val = matrix[plan]?.[feature];
  if (val === null) return null; // unlimited
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? 1 : 0;
  return 0;
}
