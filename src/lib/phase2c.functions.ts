/**
 * Phase 2C server functions (thin wrappers): claims, staff, branches, credits, billing.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  addStaffMember,
  approveClaimRequest,
  createClaimRequest,
  getBusinessBillingInfo,
  getCreditBalances,
  getStaffMembers,
  isSuperadmin,
} from "./phase2c.server";

async function requireSuperadminFn(userId: string) {
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

// ── Claim flow ──────────────────────────────────────────────
const createClaimSchema = z.object({
  business_id: z.string().uuid(),
  notes: z.string().max(1000).optional(),
});

export const submitClaim = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createClaimSchema.parse(d))
  .handler(async ({ context, data }) => {
    return createClaimRequest(context.userId, data.business_id, data.notes);
  });

const approveClaimSchema = z.object({ claim_id: z.string().uuid() });

export const approveClaim = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => approveClaimSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadminFn(context.userId);
    return approveClaimRequest(data.claim_id);
  });

// ── Credits ──────────────────────────────────────────────────
const creditsSchema = z.object({ business_id: z.string().uuid() });

export const getMyCredits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => creditsSchema.parse(d))
  .handler(async ({ context, data }) => {
    // Verify owner or staff
    const { data: bus } = await context.supabase
      .from("businesses")
      .select("owner_id")
      .eq("id", data.business_id)
      .maybeSingle();
    if (!bus || bus.owner_id !== context.userId) {
      const { data: member } = await context.supabase
        .from("business_members")
        .select("id")
        .eq("business_id", data.business_id)
        .eq("user_id", context.userId)
        .maybeSingle();
      if (!member) throw new Error("Unauthorized.");
    }
    return getCreditBalances(data.business_id);
  });

// ── Staff management ────────────────────────────────────────
const addStaffSchema = z.object({
  business_id: z.string().uuid(),
  staff_user_id: z.string().uuid(),
});

export const addStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => addStaffSchema.parse(d))
  .handler(async ({ context, data }) => {
    return addStaffMember(context.userId, data.business_id, data.staff_user_id);
  });

const staffListSchema = z.object({ business_id: z.string().uuid() });

export const getStaff = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => staffListSchema.parse(d))
  .handler(async ({ context, data }) => {
    return getStaffMembers(data.business_id);
  });

// ── Billing info ────────────────────────────────────────────
const billingSchema = z.object({ business_id: z.string().uuid() });

export const getBilling = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => billingSchema.parse(d))
  .handler(async ({ context, data }) => {
    // Verify owner
    const { data: bus } = await context.supabase
      .from("businesses")
      .select("owner_id")
      .eq("id", data.business_id)
      .maybeSingle();
    if (!bus || bus.owner_id !== context.userId) {
      throw new Error("Unauthorized: you do not own this business.");
    }
    return getBusinessBillingInfo(data.business_id);
  });
