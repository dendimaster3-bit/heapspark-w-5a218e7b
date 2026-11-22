/**
 * Phase 6 businesses-for-sale — read helpers (publishable + admin clients).
 * Public listing reads, single-listing read, filter options, owner listings,
 * seller enquiries, buyer enquiries, and saved listings.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "./sale.shared";
import type {
  SaleListingRow,
  PublicSaleListing,
  SaleEnquiryRow,
  SaleEnquiryWithListing,
  SaleEnquiryWithBuyer,
  SaleFilters,
  SaleFilterOptions,
} from "./sale.types";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Untyped so .insert()/.update() on sale tables (not yet in the generated
// Database type) accept object literals instead of `never`.
async function adminClient(): Promise<SupabaseClient<any>> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient<any>;
}

export const SALE_SELECT =
  "id, seller_id, business_id, slug, title, industry, district_slug, locality_slug, asking_price_rs, annual_revenue_rs, annual_profit_rs, reason_for_selling, description, photos, is_confidential, contact_email, contact_whatsapp, status, payment_id, created_at, updated_at";

const ENQUIRY_SELECT =
  "id, listing_id, buyer_id, message, nda_accepted, status, approved_at, created_at, updated_at";

/** Mask a confidential listing for an unapproved viewer. */
function maskListing(
  row: SaleListingRow,
  revealed: boolean,
): PublicSaleListing {
  if (row.is_confidential && !revealed) {
    return {
      ...row,
      revealed: false,
      display_title: "Confidential business",
      display_district: row.district_slug, // district stays (region only); locality hidden
      description: null,
      photos: [],
      locality_slug: null,
    };
  }
  return {
    ...row,
    revealed: true,
    display_title: row.title,
    display_district: row.district_slug,
    description: row.description,
  };
}

/** Public listing: only live listings. */
export async function fetchPublicSales(
  filters: SaleFilters,
): Promise<PublicSaleListing[]> {
  const supabase = makePublishableClient();
  let query = supabase
    .from("business_sales")
    .select(SALE_SELECT)
    .eq("status", "live")
    .order("created_at", { ascending: false })
    .limit(200);

  if (filters.industry) query = query.eq("industry", filters.industry);
  if (filters.district_slug)
    query = query.eq("district_slug", filters.district_slug);
  if (filters.price_min != null)
    query = query.gte("asking_price_rs", filters.price_min);
  if (filters.price_max != null)
    query = query.lte("asking_price_rs", filters.price_max);

  const { data, error } = await query;
  if (error || !data) return [];
  const rows = data as unknown as SaleListingRow[];
  return rows.map((r) => maskListing(r, false));
}

/** Single public listing by slug. Reveals confidential details if the viewer
 *  has an approved enquiry (caller passes the viewer's user id). */
export async function fetchPublicSaleBySlug(
  slug: string,
  viewerUserId: string | null,
): Promise<PublicSaleListing | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("business_sales")
    .select(SALE_SELECT)
    .eq("slug", slug)
    .in("status", ["live", "under_offer", "sold"])
    .maybeSingle();
  if (error || !data) return null;
  const row = data as unknown as SaleListingRow;

  let revealed = !row.is_confidential;
  if (row.is_confidential && viewerUserId) {
    const db = await adminClient();
    const { data: enq } = await db
      .from("sale_enquiries")
      .select("status")
      .eq("listing_id", row.id)
      .eq("buyer_id", viewerUserId)
      .maybeSingle();
    revealed = (enq as { status: string } | null)?.status === "approved";
  }
  return maskListing(row, revealed);
}

/** Filter options for the listing page. */
export async function fetchSaleFilterOptions(): Promise<SaleFilterOptions> {
  const supabase = makePublishableClient();
  const [distRes, indRes] = await Promise.all([
    supabase.from("districts").select("slug, name").order("sort_order"),
    supabase
      .from("business_sales")
      .select("industry")
      .eq("status", "live")
      .order("industry"),
  ]);
  const industries = [
    ...new Set(
      ((indRes.data ?? []) as { industry: string }[]).map((r) => r.industry),
    ),
  ].sort();
  return {
    industries,
    districts: (distRes.data ?? []) as { slug: string; name: string }[],
  };
}

// ── Owner reads (admin client) ──────────────────────────────────

export async function fetchOwnerSales(
  ownerId: string,
): Promise<SaleListingRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("business_sales")
    .select(SALE_SELECT)
    .eq("seller_id", ownerId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as unknown as SaleListingRow[];
}

export async function fetchOwnerSaleBySlug(
  ownerId: string,
  slug: string,
): Promise<SaleListingRow | null> {
  const db = await adminClient();
  const { data, error } = await db
    .from("business_sales")
    .select(SALE_SELECT)
    .eq("slug", slug)
    .eq("seller_id", ownerId)
    .maybeSingle();
  if (error || !data) return null;
  return data as unknown as SaleListingRow;
}

export async function fetchEnquiriesForListing(
  ownerId: string,
  listingId: string,
): Promise<SaleEnquiryWithBuyer[]> {
  const db = await adminClient();
  const { data: listing } = await db
    .from("business_sales")
    .select("id, seller_id")
    .eq("id", listingId)
    .maybeSingle();
  const l = listing as { id: string; seller_id: string } | null;
  if (!l || l.seller_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this listing.");
  }
  const { data, error } = await db
    .from("sale_enquiries")
    .select(ENQUIRY_SELECT)
    .eq("listing_id", listingId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  const rows = data as unknown as SaleEnquiryRow[];
  if (rows.length === 0) return [];
  const userIds = [...new Set(rows.map((r) => r.buyer_id))];
  const { data: profiles } = await db
    .from("profiles")
    .select("id, full_name")
    .in("id", userIds);
  const nameMap = new Map(
    (profiles ?? []).map((p: { id: string; full_name: string | null }) => [
      p.id,
      p.full_name,
    ]),
  );
  return rows.map((r) => ({
    ...r,
    buyer_name: nameMap.get(r.buyer_id) ?? null,
    buyer_email: null,
  }));
}

// ── Buyer reads (admin client) ───────────────────────────────────

export async function fetchMyEnquiries(
  buyerId: string,
): Promise<SaleEnquiryWithListing[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("sale_enquiries")
    .select(ENQUIRY_SELECT)
    .eq("buyer_id", buyerId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  const rows = data as unknown as SaleEnquiryRow[];
  if (rows.length === 0) return [];
  const listingIds = [...new Set(rows.map((r) => r.listing_id))];
  const { data: listings } = await db
    .from("business_sales")
    .select(
      "id, slug, title, industry, district_slug, asking_price_rs, is_confidential",
    )
    .in("id", listingIds);
  const map = new Map(
    (listings ?? []).map(
      (l: {
        id: string;
        slug: string;
        title: string;
        industry: string;
        district_slug: string;
        asking_price_rs: number;
        is_confidential: boolean;
      }) => [l.id, l],
    ),
  );
  return rows.map((r) => {
    const l = map.get(r.listing_id);
    return {
      ...r,
      listing_title: l?.title ?? "Listing removed",
      listing_slug: l?.slug ?? "",
      listing_industry: l?.industry ?? "",
      listing_district: l?.district_slug ?? "",
      listing_asking_price: l?.asking_price_rs ?? 0,
      listing_is_confidential: l?.is_confidential ?? false,
    };
  });
}

export async function fetchSavedSales(
  userId: string,
): Promise<PublicSaleListing[]> {
  const db = await adminClient();
  const { data: saved, error } = await db
    .from("sale_saved")
    .select("listing_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !saved) return [];
  const ids = (saved as { listing_id: string }[]).map((s) => s.listing_id);
  if (ids.length === 0) return [];
  const { data: listings } = await db
    .from("business_sales")
    .select(SALE_SELECT)
    .in("id", ids)
    .in("status", ["live", "under_offer", "sold"]);
  const rows = (listings ?? []) as unknown as SaleListingRow[];
  return rows.map((r) => maskListing(r, false));
}

export async function isSaleSaved(
  userId: string,
  listingId: string,
): Promise<boolean> {
  const db = await adminClient();
  const { data } = await db
    .from("sale_saved")
    .select("id")
    .eq("user_id", userId)
    .eq("listing_id", listingId)
    .maybeSingle();
  return !!data;
}

// Re-exported for write helpers.
export { slugify, adminClient };
