/**
 * Server-only directory data access helpers.
 * Reads active businesses / categories / founding counts from Cloud (public RLS).
 * Used by the directory.functions.ts wrappers and loaders.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Shape we expose to the client (matches the old src/data/directory.ts interface). */
export interface BusinessRow {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  cover: string | null;
  category_slug: string;
  description: string | null;
  district_slug: string;
  locality_slug: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  google_maps_url: string | null;
  google_review_link: string | null;
  services: string[] | null;
  products: string[] | null;
  social: { facebook?: string; instagram?: string; linkedin?: string } | null;
  hours: { day: string; hours: string }[] | null;
  promo_offer: string | null;
  is_featured: boolean;
  is_founding_member: boolean;
  founding_partner_category: string | null;
  is_claimed: boolean;
  status: string;
  rating: number | null;
  review_count: number | null;
  gallery: string[] | null;
  stand_code: string | null;
  created_at: string;
}

export interface CategoryRow {
  slug: string;
  name: string;
  icon: string | null;
  intro: string | null;
  sort_order: number;
}

export interface SettingsRow {
  basic_monthly_rs: number;
  basic_annual_rs: number;
  pro_monthly_rs: number;
  pro_annual_rs: number;
  premium_monthly_rs: number;
  premium_annual_rs: number;
  founding_spots: number;
  sale_listing_rs: number;
  launch_rs: number;
  ad_spot_rs: number;
  featured_business_rs: number;
  category_spot_rs: number;
  audit_rs: number;
  site_1page_rs: number;
  site_1page_setup_rs: number;
  site_5page_rs: number;
  site_5page_setup_rs: number;
  plan_features: {
    free?: { photos: number };
    basic?: { photos: number };
    pro?: { photos: number };
    premium?: { photos: number };
  };
  announcement: string | null;
  email_notifications_enabled: boolean;
  stats_business_threshold: number;
  stats_review_threshold: number;
}

const BUSINESS_SELECT =
  "id, slug, name, logo, cover, category_slug, description, district_slug, locality_slug, address, phone, whatsapp, email, website, google_maps_url, google_review_link, services, products, social, hours, promo_offer, is_featured, is_founding_member, founding_partner_category, is_claimed, status, rating, review_count, gallery, created_at";

/**
 * Create a publishable server client for public read-only Data API calls.
 * RLS still applies; only active businesses / categories are readable.
 */
function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing Cloud env: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY. Enable Cloud from More -> Cloud.",
    );
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Fetch all categories ordered by sort_order. */
export async function fetchCategories(): Promise<CategoryRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, icon, intro, sort_order")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[directory] fetchCategories", error.message);
    return [];
  }
  return (data ?? []) as unknown as CategoryRow[];
}

/** Fetch all active businesses. */
export async function fetchActiveBusinesses(): Promise<BusinessRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT)
    .eq("status", "active");
  if (error) {
    console.error("[directory] fetchActiveBusinesses", error.message);
    return [];
  }
  const rows = (data ?? []) as unknown as BusinessRow[];
  // Phase 2C ordering: featured (paid ad placements) first, then by plan tier,
  // then rating, then review_count. Plan tier is derived from memberships.
  return orderBusinesses(rows);
}

/** Order businesses: featured first, then Pro/Premium, then Basic/Free, then rating, then review_count. */
async function orderBusinesses(rows: BusinessRow[]): Promise<BusinessRow[]> {
  if (rows.length === 0) return rows;
  const supabase = makePublishableClient();
  const businessIds = rows.map((r) => r.id);
  const { data: memberships } = await supabase
    .from("memberships")
    .select("business_id, plan, status, expires_at")
    .in("business_id", businessIds)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  // Build a map of business_id -> active plan
  const planMap = new Map<string, string>();
  if (memberships) {
    for (const m of memberships) {
      if (planMap.has(m.business_id)) continue;
      // skip expired
      if (m.expires_at && new Date(m.expires_at).getTime() < Date.now()) {
        planMap.set(m.business_id, "free");
        continue;
      }
      planMap.set(m.business_id, (m.plan ?? "free").toLowerCase());
    }
  }

  const tierRank = (plan: string | undefined): number => {
    const p = (plan ?? "free").toLowerCase();
    if (p === "premium") return 3;
    if (p === "pro") return 2;
    if (p === "basic") return 1;
    return 0;
  };

  return [...rows].sort((a, b) => {
    // featured first
    const fa = a.is_featured ? 1 : 0;
    const fb = b.is_featured ? 1 : 0;
    if (fa !== fb) return fb - fa;
    // plan tier
    const ta = tierRank(planMap.get(a.id));
    const tb = tierRank(planMap.get(b.id));
    if (ta !== tb) return tb - ta;
    // rating
    const ra = a.rating ?? 0;
    const rb = b.rating ?? 0;
    if (rb !== ra) return rb - ra;
    // review count
    const ca = a.review_count ?? 0;
    const cb = b.review_count ?? 0;
    return cb - ca;
  });
}

/** Fetch a single business by slug (active by default, or any status if allowPending is true for preview). */
export async function fetchBusinessBySlug(
  slug: string,
  allowPending: boolean = false,
): Promise<BusinessRow | null> {
  // If preview/pending is allowed, use the admin client so pending/under-review businesses can be loaded
  if (allowPending) {
    try {
      const { supabaseAdmin } =
        await import("@/integrations/supabase/client.server");
      const { data, error } = await supabaseAdmin
        .from("businesses")
        .select(BUSINESS_SELECT)
        .eq("slug", slug)
        .maybeSingle();
      if (!error && data) {
        return data as unknown as BusinessRow;
      }
    } catch (e) {
      console.error("[directory] fetchBusinessBySlug admin preview error", e);
    }
  }

  const supabase = makePublishableClient();
  let query = supabase
    .from("businesses")
    .select(BUSINESS_SELECT)
    .eq("slug", slug);

  if (!allowPending) {
    query = query.eq("status", "active");
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    console.error("[directory] fetchBusinessBySlug", error.message);
    return null;
  }
  return (data as unknown as BusinessRow) ?? null;
}

/** Fetch featured active businesses. */
export async function fetchFeaturedBusinesses(): Promise<BusinessRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT)
    .eq("status", "active")
    .eq("is_featured", true);
  if (error) {
    console.error("[directory] fetchFeaturedBusinesses", error.message);
    return [];
  }
  return (data ?? []) as unknown as BusinessRow[];
}

/** Count active founding memberships (for the founding counter). */
export async function fetchFoundingCount(): Promise<number> {
  const supabase = makePublishableClient();
  const { count, error } = await supabase
    .from("memberships")
    .select("id", { count: "exact", head: true })
    .eq("is_founding", true)
    .eq("status", "active");
  if (error) {
    console.error("[directory] fetchFoundingCount", error.message);
    return 0;
  }
  return count ?? 0;
}

/** Count active businesses (for homepage live stats). */
export async function fetchActiveBusinessCount(): Promise<number> {
  const supabase = makePublishableClient();
  const { count, error } = await supabase
    .from("businesses")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");
  if (error) {
    console.error("[directory] fetchActiveBusinessCount", error.message);
    return 0;
  }
  return count ?? 0;
}

/** Count published reviews (for homepage live stats). */
export async function fetchPublishedReviewCount(): Promise<number> {
  const supabase = makePublishableClient();
  const { count, error } = await supabase
    .from("reviews")
    .select("id", { count: "exact", head: true })
    .eq("status", "published");
  if (error) {
    console.error("[directory] fetchPublishedReviewCount", error.message);
    return 0;
  }
  return count ?? 0;
}

/** Fetch the settings row (single row, id = 1). */
export async function fetchSettings(): Promise<SettingsRow | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("settings")
    .select(
      "basic_monthly_rs, basic_annual_rs, pro_monthly_rs, pro_annual_rs, premium_monthly_rs, premium_annual_rs, founding_spots, sale_listing_rs, launch_rs, ad_spot_rs, featured_business_rs, category_spot_rs, audit_rs, site_1page_rs, site_1page_setup_rs, site_5page_rs, site_5page_setup_rs, plan_features, announcement, email_notifications_enabled, stats_business_threshold, stats_review_threshold",
    )
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    console.error("[directory] fetchSettings", error.message);
    return null;
  }
  return (data as unknown as SettingsRow) ?? null;
}

/** Fetch businesses owned by a given user (any status — for the dashboard). */
export async function fetchMyBusinesses(
  userId: string,
): Promise<BusinessRow[]> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("businesses")
    .select(BUSINESS_SELECT)
    .eq("owner_id", userId);
  if (error) {
    console.error("[directory] fetchMyBusinesses", error.message);
    return [];
  }
  return (data ?? []) as unknown as BusinessRow[];
}
