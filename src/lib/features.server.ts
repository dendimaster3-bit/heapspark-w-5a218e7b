/**
 * Plan Features server-side helpers.
 * Defines the PlanFeature matrix, canUse(business, feature), limit(business, feature),
 * canUseUser(userId, feature), and helpers to look up active subscriptions/memberships.
 * Per rules: handlers/helpers live in *.server.ts, createServerFn wrappers in *.functions.ts.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";

export type PlanName = "free" | "spark" | "blaze" | "smart_website";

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
  directory_profile: boolean;
  direct_enquiries: boolean;
  seo_friendly_profile: boolean;
  free_launchpad_submissions: boolean;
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
    job_postings: 0,
    sale_listings: 0,
    launches: 0,
    smart_website_included: false,
    directory_profile: true,
    direct_enquiries: false,
    seo_friendly_profile: true,
    free_launchpad_submissions: false,
  },
  spark: {
    photo_limit: null,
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
    business_limit: null,
    job_postings: null,
    sale_listings: null,
    launches: null,
    smart_website_included: false,
    directory_profile: true,
    direct_enquiries: true,
    seo_friendly_profile: true,
    free_launchpad_submissions: true,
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
    launch_credits_per_year: 12,
    audit_credits_per_year: 12,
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
    directory_profile: true,
    direct_enquiries: true,
    seo_friendly_profile: true,
    free_launchpad_submissions: true,
  },
  smart_website: {
    photo_limit: 0,
    can_reply: false,
    review_stand: false,
    widget_tabs: 0,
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
    staff_logins: 0,
    showcase_layouts: 0,
    showcase_count: 0,
    showcase_max_picks: 0,
    business_limit: 0,
    job_postings: 0,
    sale_listings: 0,
    launches: 0,
    smart_website_included: true,
    directory_profile: false,
    direct_enquiries: false,
    seo_friendly_profile: false,
    free_launchpad_submissions: false,
  },
};

/** A plan row from the plans table. */
export interface PlanRow {
  id: string;
  slug: string;
  name: string;
  price_yearly: number;
  features: Record<string, unknown>;
  sort_order: number;
  is_active: boolean;
}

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

async function makeAdminClient(): Promise<
  import("@supabase/supabase-js").SupabaseClient<Database>
> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient<Database>;
}

/** Fetch all active plans from the plans table, ordered by sort_order. */
export async function getAllPlans(): Promise<PlanRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("plans")
    .select("id, slug, name, price_yearly, features, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return [];
  return data as unknown as PlanRow[];
}

/** Read the plan_features JSON from settings (id=1) — legacy compatibility. */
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

/** Read the spark_covers_all_businesses setting. */
export async function getSparkCoversAllBusinesses(): Promise<boolean> {
  const supabase = makePublishableClient();
  const { data } = await supabase
    .from("settings")
    .select("spark_covers_all_businesses")
    .eq("id", 1)
    .maybeSingle();
  return (data?.spark_covers_all_businesses as boolean | undefined) ?? true;
}

/**
 * Resolve a plan slug (from plans table) or a legacy plan name to a
 * PlanName the feature matrix understands.
 */
export function resolvePlanName(slug: string | null | undefined): PlanName {
  if (!slug) return "free";
  const s = slug.toLowerCase().trim();
  if (s === "spark" || s === "basic") return "spark";
  if (s === "blaze" || s === "pro" || s === "premium") return "blaze";
  if (s === "smart_website" || s === "smart-website") return "smart_website";
  return "free";
}

/**
 * Get the effective plan for a user. Checks subscriptions first (new system),
 * then falls back to legacy memberships. When spark_covers_all_businesses is
 * true, a Spark/Blaze subscription covers all the user's businesses.
 */
export async function getActivePlanForUser(userId: string): Promise<PlanName> {
  const db = await makeAdminClient();

  // Check subscriptions (new system) — highest tier wins.
  const { data: subs } = await db
    .from("subscriptions")
    .select("plan_slug, status, renews_at")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (subs && subs.length > 0) {
    const now = Date.now();
    let best: PlanName = "free";
    const rank: Record<PlanName, number> = {
      free: 0,
      smart_website: 0,
      spark: 1,
      blaze: 2,
    };
    for (const s of subs) {
      if (s.renews_at && new Date(s.renews_at).getTime() < now) continue;
      const p = resolvePlanName(s.plan_slug);
      if (rank[p] > rank[best]) best = p;
    }
    if (best !== "free") return best;
  }

  // Fallback: legacy memberships. If spark_covers_all_businesses, a single
  // active Spark/Blaze membership covers all the user's businesses.
  const coversAll = await getSparkCoversAllBusinesses();
  const { data: businesses } = await db
    .from("businesses")
    .select("id")
    .eq("owner_id", userId);
  if (!businesses || businesses.length === 0) return "free";

  if (coversAll) {
    // Any active non-free membership → user-level plan.
    for (const b of businesses) {
      const p = await getActivePlanForBusiness(b.id, db);
      if (p === "blaze") return "blaze";
      if (p === "spark") return "spark"; // keep checking for blaze
    }
    return "free";
  }

  // Per-business: return the highest.
  let best: PlanName = "free";
  for (const b of businesses) {
    const p = await getActivePlanForBusiness(b.id, db);
    if (p === "blaze") return "blaze";
    if (p === "spark") best = "spark";
  }
  return best;
}

/**
 * Lookup active membership plan for a business. Returns 'free' if no active
 * unexpired membership. Also checks per-business subscriptions.
 */
export async function getActivePlanForBusiness(
  businessId: string,
  client?: import("@supabase/supabase-js").SupabaseClient,
): Promise<PlanName> {
  const supabase = client ?? (await makeAdminClient());

  // Check per-business subscriptions (new system).
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan_slug, status, renews_at")
    .eq("business_id", businessId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (
    sub &&
    (!sub.renews_at || new Date(sub.renews_at).getTime() >= Date.now())
  ) {
    return resolvePlanName(sub.plan_slug);
  }

  // Legacy: memberships table.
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
  return resolvePlanName(data.plan);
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
  if (val === null) return true;
  return false;
}

/** Return the numeric limit for a business feature. null = unlimited. */
export async function limit(
  businessId: string,
  feature: FeatureKey,
): Promise<number | null> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForBusiness(businessId);
  const val = matrix[plan]?.[feature];
  if (val === null) return null;
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? 1 : 0;
  return 0;
}

/**
 * canUseUser(userId, feature) — the single helper every page should use
 * to decide access by plan. Resolves the user's effective plan (from
 * subscriptions or legacy memberships) and checks the feature matrix.
 */
export async function canUseUser(
  userId: string,
  feature: FeatureKey,
): Promise<boolean> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForUser(userId);
  const val = matrix[plan]?.[feature];
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val > 0;
  if (val === null) return true;
  return false;
}

/** Numeric limit for a user-level feature. null = unlimited. */
export async function limitUser(
  userId: string,
  feature: FeatureKey,
): Promise<number | null> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForUser(userId);
  const val = matrix[plan]?.[feature];
  if (val === null) return null;
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? 1 : 0;
  return 0;
}

/**
 * Create a subscription row (status pending) for a user/business + plan.
 * Returns the subscription id. Used by the List Your Business flow.
 */
export async function createSubscription(
  userId: string,
  planSlug: string,
  businessId?: string,
  amountRs?: number,
): Promise<{ id: string }> {
  const db = await makeAdminClient();
  const now = new Date();
  const renews = new Date(now);
  renews.setFullYear(renews.getFullYear() + 1);

  const { data, error } = await db
    .from("subscriptions")
    .insert({
      user_id: userId,
      business_id: businessId ?? null,
      plan_slug: planSlug,
      amount_rs: amountRs ?? 0,
      starts_at: now.toISOString(),
      renews_at: renews.toISOString(),
      status: "pending",
    })
    .select("id")
    .single();
  if (error || !data) {
    throw new Error(`Failed to create subscription: ${error?.message}`);
  }
  return { id: data.id };
}

/** Activate a subscription after payment is confirmed. */
export async function activateSubscription(
  subscriptionId: string,
  paymentRef: string,
): Promise<void> {
  const db = await makeAdminClient();
  const now = new Date();
  const renews = new Date(now);
  renews.setFullYear(renews.getFullYear() + 1);

  await db
    .from("subscriptions")
    .update({
      status: "active",
      starts_at: now.toISOString(),
      renews_at: renews.toISOString(),
      payment_ref: paymentRef,
    })
    .eq("id", subscriptionId)
    .eq("status", "pending");
}

/** Check if a user is a legacy member (legacy_plan = true). */
export async function isLegacyMember(
  userId: string,
): Promise<{ legacy: boolean; planName: string | null }> {
  const db = await makeAdminClient();
  const { data } = await db
    .from("profiles")
    .select("legacy_plan, legacy_plan_name")
    .eq("id", userId)
    .maybeSingle();
  return {
    legacy: !!data?.legacy_plan,
    planName: (data?.legacy_plan_name as string | null) ?? null,
  };
}
