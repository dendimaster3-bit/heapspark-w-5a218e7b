/**
 * Phase 2C server helpers: claims, staff, branches, credits, billing, founding logic.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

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

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface ClaimRow {
  id: string;
  business_id: string;
  user_id: string;
  status: string;
  notes: string | null;
  created_at: string;
}

export interface CreditBalance {
  launch: number;
  audit: number;
}

export interface StaffMemberRow {
  id: string;
  business_id: string;
  user_id: string;
  role: string;
  full_name?: string | null;
  created_at: string;
}

/** Check if user is superadmin. */
export async function isSuperadmin(userId: string): Promise<boolean> {
  const db = await adminClient();
  const { data } = await db.rpc("has_role", {
    _user_id: userId,
    _role: "superadmin",
  });
  return !!data;
}

/** Create a claim request for an unclaimed business. */
export async function createClaimRequest(
  userId: string,
  businessId: string,
  notes?: string,
): Promise<{ id: string }> {
  const db = await adminClient();
  // Ensure business is unclaimed
  const { data: bus } = await db
    .from("businesses")
    .select("is_claimed, owner_id")
    .eq("id", businessId)
    .single();

  if (bus && bus.is_claimed && bus.owner_id) {
    throw new Error("This business is already claimed.");
  }

  const { data, error } = await db
    .from("business_claims")
    .insert({
      user_id: userId,
      business_id: businessId,
      status: "pending",
      notes: notes ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`Failed to submit claim: ${error?.message}`);
  }

  // Set claim_status on business
  await db
    .from("businesses")
    .update({ claim_status: "pending" })
    .eq("id", businessId);

  return { id: data.id };
}

/** Approve a claim request (superadmin only). Sets owner_id and is_claimed=true. */
export async function approveClaimRequest(
  claimId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: claim, error: cErr } = await db
    .from("business_claims")
    .select("id, business_id, user_id")
    .eq("id", claimId)
    .single();

  if (cErr || !claim) throw new Error("Claim request not found.");

  // Update business
  const { error: bErr } = await db
    .from("businesses")
    .update({
      owner_id: claim.user_id,
      is_claimed: true,
      claim_status: "approved",
    })
    .eq("id", claim.business_id);

  if (bErr) throw new Error(`Failed to assign business owner: ${bErr.message}`);

  // Update claim status
  await db
    .from("business_claims")
    .update({ status: "approved" })
    .eq("id", claimId);

  return { ok: true };
}

/** Get credit balances for a business. */
export async function getCreditBalances(
  businessId: string,
): Promise<CreditBalance> {
  const db = await adminClient();
  const { data } = await db
    .from("credits")
    .select("kind, amount")
    .eq("business_id", businessId);

  let launch = 0;
  let audit = 0;
  if (data) {
    for (const r of data) {
      if (r.kind === "launch") launch += r.amount;
      if (r.kind === "audit") audit += r.amount;
    }
  }
  return { launch, audit };
}

/** Add staff member to a business. */
export async function addStaffMember(
  ownerId: string,
  businessId: string,
  staffUserId: string,
): Promise<{ id: string }> {
  const db = await adminClient();
  // Verify owner
  const { data: bus } = await db
    .from("businesses")
    .select("owner_id")
    .eq("id", businessId)
    .single();

  if (!bus || bus.owner_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this business.");
  }

  const { data, error } = await db
    .from("business_members")
    .insert({
      business_id: businessId,
      user_id: staffUserId,
      role: "staff",
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`Failed to add staff member: ${error?.message}`);
  }
  return { id: data.id };
}

/** Fetch staff members for a business. */
export async function getStaffMembers(
  businessId: string,
): Promise<StaffMemberRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("business_members")
    .select("id, business_id, user_id, role, created_at")
    .eq("business_id", businessId);

  if (error || !data) return [];
  return data as unknown as StaffMemberRow[];
}

export interface CreditLedgerRow {
  id: string;
  kind: string;
  amount: number;
  reason: string | null;
  created_at: string;
}

/** Get the full credit ledger for a business (grants and usages). */
export async function getCreditLedger(
  businessId: string,
): Promise<CreditLedgerRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("credits")
    .select("id, kind, amount, reason, created_at")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as unknown as CreditLedgerRow[];
}

/** Get current active membership info for a business (including founding status & renewal). */
export async function getBusinessBillingInfo(businessId: string) {
  const db = await adminClient();
  const { data: bus } = await db
    .from("businesses")
    .select(
      "id, name, is_founding_member, locked_price_rs, locked_billing_cycle",
    )
    .eq("id", businessId)
    .single();

  const { data: membership } = await db
    .from("memberships")
    .select(
      "id, plan, billing_cycle, started_at, expires_at, status, is_founding, locked_price_rs",
    )
    .eq("business_id", businessId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: payments } = await db
    .from("payments")
    .select("id, product_type, amount_rs, status, paid_at, created_at")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  const credits = await getCreditBalances(businessId);
  const ledger = await getCreditLedger(businessId);

  return {
    business: bus,
    membership: membership ?? {
      plan: "free",
      status: "active",
      billing_cycle: null,
      expires_at: null,
      is_founding: false,
    },
    payments: payments ?? [],
    credits,
    ledger,
  };
}

/** Helper called during payment callback to apply founding status & Blaze perks. */
export async function processPaidMembershipPerks(
  businessId: string,
  plan: string,
  billingCycle: string,
  amountRs: number,
) {
  const db = await adminClient();

  // 1. Check founding eligibility — first 100 paid Spark members.
  const { count: foundingCount } = await db
    .from("memberships")
    .select("id", { count: "exact", head: true })
    .eq("is_founding", true)
    .eq("status", "active");

  const { data: settings } = await db
    .from("settings")
    .select("founding_spots")
    .eq("id", 1)
    .single();

  const foundingLimit = settings?.founding_spots ?? 100;
  let isFounding = false;

  // First 100 paid Spark (or Blaze if already founding) get founding status.
  const normalizedPlan = plan.toLowerCase();
  if (
    (foundingCount ?? 0) < foundingLimit &&
    (normalizedPlan === "spark" || normalizedPlan === "basic")
  ) {
    isFounding = true;
    await db
      .from("businesses")
      .update({
        is_founding_member: true,
        locked_price_rs: amountRs,
        locked_billing_cycle: billingCycle,
      })
      .eq("id", businessId);

    await db
      .from("memberships")
      .update({
        is_founding: true,
        locked_price_rs: amountRs,
        locked_billing_cycle: billingCycle,
        amount_rs: amountRs,
      })
      .eq("business_id", businessId)
      .eq("status", "active");
  }

  // 2. Blaze perks: auto-create Featured Business ad booking + grant 1 launch + 1 audit credit per year
  if (normalizedPlan === "blaze" || normalizedPlan === "premium") {
    const expiresAt = new Date();
    if (billingCycle === "yearly") {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    } else {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    }

    // Insert featured business ad booking
    await db.from("ad_bookings").insert({
      business_id: businessId,
      product_slug: "featured_business",
      status: "active",
      starts_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
      creative: { badge: "Blaze Included" },
    });

    // Grant 1 launch credit & 1 audit credit (per membership year)
    await db.from("credits").insert([
      {
        business_id: businessId,
        kind: "launch",
        amount: 1,
        reason: "blaze_included",
      },
      {
        business_id: businessId,
        kind: "audit",
        amount: 1,
        reason: "blaze_included",
      },
    ]);
  }

  // 3. Sweep expired founding memberships (>30 days expired)
  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const { data: lapsedFounding } = await db
    .from("memberships")
    .select("business_id")
    .eq("is_founding", true)
    .lt("expires_at", thirtyDaysAgo);

  if (lapsedFounding && lapsedFounding.length > 0) {
    for (const item of lapsedFounding) {
      await db
        .from("businesses")
        .update({
          is_founding_member: false,
          locked_price_rs: null,
          locked_billing_cycle: null,
        })
        .eq("id", item.business_id);

      await db
        .from("memberships")
        .update({ is_founding: false })
        .eq("business_id", item.business_id);
    }
  }

  return { isFounding };
}
