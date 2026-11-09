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
  status: string;
  rating: number | null;
  review_count: number | null;
  gallery: string[] | null;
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
}

const BUSINESS_SELECT =
  "id, slug, name, logo, cover, category_slug, description, district_slug, locality_slug, address, phone, whatsapp, email, website, google_maps_url, google_review_link, services, products, social, hours, promo_offer, is_featured, is_founding_member, founding_partner_category, status, rating, review_count";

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
  return (data ?? []) as unknown as BusinessRow[];
}

/** Fetch a single business by slug (must be active for public reads). */
export async function fetchBusinessBySlug(
  slug: string,
): Promise<BusinessRow | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT)
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();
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

/** Fetch the settings row (single row, id = 1). */
export async function fetchSettings(): Promise<SettingsRow | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("settings")
    .select(
      "basic_monthly_rs, basic_annual_rs, pro_monthly_rs, pro_annual_rs, premium_monthly_rs, premium_annual_rs, founding_spots, sale_listing_rs, launch_rs, ad_spot_rs, featured_business_rs, category_spot_rs, audit_rs, site_1page_rs, site_1page_setup_rs, site_5page_rs, site_5page_setup_rs, plan_features",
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
  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );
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