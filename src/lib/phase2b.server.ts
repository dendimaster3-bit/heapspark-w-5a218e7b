/**
 * Phase 2B server-only data access helpers.
 * Reads districts/localities, ad products/bookings, service plans/orders,
 * partner applications, referral codes/referrals, contact messages.
 * Used by the phase2b.functions.ts wrappers.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";

export interface DistrictRow {
  slug: string;
  name: string;
  sort_order: number;
}
export interface LocalityRow {
  slug: string;
  district_slug: string;
  name: string;
  sort_order: number;
}
export interface AdProductRow {
  slug: string;
  name: string;
  kind: string;
  price_rs: number;
  billing: string;
  slots_total: number;
}
export interface AdBookingRow {
  id: string;
  user_id: string | null;
  business_id: string | null;
  product_slug: string;
  position: string | null;
  slot_index: number | null;
  category_slug: string | null;
  creative: Json | null;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
  created_at: string;
}
export interface ServicePlanRow {
  slug: string;
  name: string;
  monthly_rs: number;
  setup_rs: number;
}
export interface ServiceOrderRow {
  id: string;
  user_id: string | null;
  kind: string;
  plan_slug: string | null;
  business_id: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  details: Json | null;
  status: string;
  notes: string | null;
  payment_id: string | null;
  created_at: string;
}
export interface PartnerApplicationRow {
  id: string;
  user_id: string | null;
  kind: string;
  full_name: string;
  business_name: string | null;
  category_slug: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  message: string | null;
  status: string;
  notes: string | null;
  created_at: string;
}
export interface ReferralCodeRow {
  code: string;
  user_id: string;
  created_at: string;
}
export interface ReferralRow {
  id: string;
  referrer_user_id: string | null;
  referred_user_id: string | null;
  referred_business_id: string | null;
  referral_code: string | null;
  status: string;
  created_at: string;
}
export interface ContactMessageRow {
  id: string;
  user_id: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  message: string;
  status: string;
  notes: string | null;
  created_at: string;
}

/** Publishable client for public reads (RLS applies). */
function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing Cloud env: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// ── Districts & localities ───────────────────────────────────
export async function fetchDistricts(): Promise<DistrictRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("districts")
    .select("slug, name, sort_order")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[phase2b] fetchDistricts", error.message);
    return [];
  }
  return (data ?? []) as unknown as DistrictRow[];
}

export async function fetchLocalities(): Promise<LocalityRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("localities")
    .select("slug, district_slug, name, sort_order")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[phase2b] fetchLocalities", error.message);
    return [];
  }
  return (data ?? []) as unknown as LocalityRow[];
}

// ── Ad products & bookings ───────────────────────────────────
export async function fetchAdProducts(): Promise<AdProductRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("ad_products")
    .select("slug, name, kind, price_rs, billing, slots_total")
    .order("slug");
  if (error) {
    console.error("[phase2b] fetchAdProducts", error.message);
    return [];
  }
  return (data ?? []) as unknown as AdProductRow[];
}

export async function fetchActiveAdBookings(): Promise<AdBookingRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("ad_bookings")
    .select(
      "id, user_id, business_id, product_slug, position, slot_index, category_slug, creative, status, starts_at, expires_at, created_at",
    )
    .eq("status", "active")
    .order("created_at", { ascending: true });
  if (error) {
    console.error("[phase2b] fetchActiveAdBookings", error.message);
    return [];
  }
  return (data ?? []) as unknown as AdBookingRow[];
}

// Count active audit service orders in the current month.
export async function fetchActiveAuditCount(): Promise<number> {
  const db = await adminClient();
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const firstOfMonth = `${year}-${month}-01T00:00:00Z`;
  const { count, error } = await db
    .from("service_orders")
    .select("id", { count: "exact", head: true })
    .eq("kind", "audit")
    .in("status", ["new", "approved", "completed"])
    .gte("created_at", firstOfMonth);
  if (error) {
    console.error("[phase2b] fetchActiveAuditCount", error.message);
    return 0;
  }
  return count ?? 0;
}

// ── Service plans ────────────────────────────────────────────
export async function fetchServicePlans(): Promise<ServicePlanRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("service_plans")
    .select("slug, name, monthly_rs, setup_rs")
    .order("slug");
  if (error) {
    console.error("[phase2b] fetchServicePlans", error.message);
    return [];
  }
  return (data ?? []) as unknown as ServicePlanRow[];
}

// ── Admin lead reads (service_role) ──────────────────────────
async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function fetchAllServiceOrders(): Promise<ServiceOrderRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("service_orders")
    .select(
      "id, user_id, kind, plan_slug, business_id, contact_name, contact_email, contact_phone, details, status, notes, payment_id, created_at",
    )
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[phase2b] fetchAllServiceOrders", error.message);
    return [];
  }
  return (data ?? []) as unknown as ServiceOrderRow[];
}

export async function fetchAllPartnerApplications(): Promise<
  PartnerApplicationRow[]
> {
  const db = await adminClient();
  const { data, error } = await db
    .from("partner_applications")
    .select(
      "id, user_id, kind, full_name, business_name, category_slug, phone, email, website, message, status, notes, created_at",
    )
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[phase2b] fetchAllPartnerApplications", error.message);
    return [];
  }
  return (data ?? []) as unknown as PartnerApplicationRow[];
}

export async function fetchAllContactMessages(): Promise<ContactMessageRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("contact_messages")
    .select(
      "id, user_id, first_name, last_name, email, phone, message, status, notes, created_at",
    )
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[phase2b] fetchAllContactMessages", error.message);
    return [];
  }
  return (data ?? []) as unknown as ContactMessageRow[];
}

export async function fetchAllReferrals(): Promise<ReferralRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("referrals")
    .select(
      "id, referrer_user_id, referred_user_id, referred_business_id, referral_code, status, created_at",
    )
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[phase2b] fetchAllReferrals", error.message);
    return [];
  }
  return (data ?? []) as unknown as ReferralRow[];
}

// ── Referral code lookup (public) ────────────────────────────
export async function lookupReferralCode(
  code: string,
): Promise<ReferralCodeRow | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("referral_codes")
    .select("code, user_id, created_at")
    .eq("code", code.toUpperCase())
    .maybeSingle();
  if (error) {
    console.error("[phase2b] lookupReferralCode", error.message);
    return null;
  }
  return (data as unknown as ReferralCodeRow) ?? null;
}
