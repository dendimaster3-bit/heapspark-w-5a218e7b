/**
 * Phase 11 referral server functions (thin wrappers).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  getOrCreateReferralCode,
  getReferralSettings,
  isSuperadmin,
  type ReferralSettings,
} from "./referral-core.server";
import {
  getReferralDashboard,
  getPayoutAccount,
  savePayoutAccount,
  requestPayout,
  convertToCredit,
  adminGetPayoutQueue,
  adminMarkPayoutPaid,
  adminRejectPayout,
  adminGetAllReferrals,
  adminEndReferral,
  adminDisableCode,
  adminGetReferrers,
  adminGetStatusChanges,
  adminGetOwedSummary,
  type ReferralDashboardData,
  type PayoutAccountRow,
  type AdminPayoutRow,
  type AdminReferralRow,
  type AdminReferrerRow,
  type AdminStatusChangeRow,
  type AdminOwedEntry,
} from "./referral-dashboard.server";
import {
  setMyAutoCreditFlag,
  getMyCreditBalance,
  getMyCreditLedger,
} from "./credit.functions";

export type {
  ReferralDashboardData,
  PayoutAccountRow,
  ReferralSettings,
  AdminPayoutRow,
  AdminReferralRow,
  AdminReferrerRow,
  AdminStatusChangeRow,
  AdminOwedEntry,
};
export { setMyAutoCreditFlag, getMyCreditBalance, getMyCreditLedger };

// ── Public: get referral settings (for page display) ──────────
export const getReferralConfig = createServerFn({ method: "GET" }).handler(
  async () => getReferralSettings(),
);

// ── Authed: get or create referral code ───────────────────────
const codeSchema = z.object({
  full_name: z.string().min(1).max(120),
  email: z.string().email().max(200).optional(),
  phone: z.string().max(60).optional(),
});

export const ensureReferralCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => codeSchema.parse(d))
  .handler(async ({ context, data }) => {
    return getOrCreateReferralCode(
      context.userId,
      data.full_name,
      data.email,
      data.phone,
    );
  });

// ── Authed: get referral dashboard ─────────────────────────────
export const fetchReferralDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return getReferralDashboard(context.userId);
  });

// ── Authed: save payout account ────────────────────────────────
const payoutAccountSchema = z.object({
  account_holder_name: z.string().min(1).max(120),
  bank: z.enum([
    "MCB",
    "SBM",
    "ABSA",
    "AfrAsia",
    "Bank One",
    "MauBank",
    "Standard Chartered",
    "HSBC",
    "BCP",
    "Other",
  ]),
  account_number: z.string().min(4).max(40),
  iban: z.string().max(40).optional(),
});

export const savePayoutAccountFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => payoutAccountSchema.parse(d))
  .handler(async ({ context, data }) => {
    return savePayoutAccount(context.userId, data);
  });

// ── Authed: request payout ────────────────────────────────────
export const requestPayoutFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return requestPayout(context.userId);
  });

// ── Authed: convert to credit ──────────────────────────────────
export const convertToCreditFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return convertToCredit(context.userId);
  });

// ── Admin: payout queue ────────────────────────────────────────
async function requireAdmin(userId: string) {
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

export const adminFetchPayoutQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.userId);
    return adminGetPayoutQueue();
  });

const markPaidSchema = z.object({
  payout_id: z.string().uuid(),
  bank_reference: z.string().min(1).max(100),
  transfer_date: z.string().min(1),
});

export const adminMarkPayoutPaidFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => markPaidSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    await adminMarkPayoutPaid(
      data.payout_id,
      data.bank_reference,
      data.transfer_date,
    );
    return { ok: true };
  });

const rejectSchema = z.object({
  payout_id: z.string().uuid(),
  reason: z.string().min(1).max(500),
});

export const adminRejectPayoutFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => rejectSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    await adminRejectPayout(data.payout_id, data.reason);
    return { ok: true };
  });

export const adminFetchAllReferrals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.userId);
    return adminGetAllReferrals();
  });

const endReferralSchema = z.object({
  referral_id: z.string().uuid(),
  reason: z.string().min(1).max(500),
});

export const adminEndReferralFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => endReferralSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    await adminEndReferral(data.referral_id, data.reason);
    return { ok: true };
  });

const disableCodeSchema = z.object({ code: z.string().min(3).max(20) });

export const adminDisableCodeFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => disableCodeSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    await adminDisableCode(data.code);
    return { ok: true };
  });

export const adminFetchReferrers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.userId);
    return adminGetReferrers();
  });

export const adminFetchStatusChanges = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.userId);
    return adminGetStatusChanges();
  });

export const adminFetchOwedSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.userId);
    return adminGetOwedSummary();
  });
