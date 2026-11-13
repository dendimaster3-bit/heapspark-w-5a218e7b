/**
 * Phase 11 §12: Heapspark credit — server functions (thin wrappers).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isSuperadmin } from "./referral-core.server";
import {
  getCreditBalance,
  getCreditLedger,
  getAutoCreditFlag,
  setAutoCreditFlag,
  adminGetAllCreditBalances,
  adminGetUserCreditLedger,
  adminAddCredit,
  adminRemoveCredit,
  adminGetTotalCreditOutstanding,
  creditLedgerToCsv,
  type CreditLedgerEntry,
  type AdminCreditUserRow,
} from "./credit.server";

export type { CreditLedgerEntry, AdminCreditUserRow };

// ── Authed: get my credit balance ─────────────────────────────
export const getMyCreditBalance = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return getCreditBalance(context.userId);
  });

// ── Authed: get my credit ledger ───────────────────────────────
export const getMyCreditLedger = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return getCreditLedger(context.userId);
  });

// ── Authed: get auto-credit flag ──────────────────────────────
export const getMyAutoCreditFlag = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return getAutoCreditFlag(context.userId);
  });

// ── Authed: set auto-credit flag ──────────────────────────────
export const setMyAutoCreditFlag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ value: z.boolean() }).parse(d))
  .handler(async ({ context, data }) => {
    await setAutoCreditFlag(context.userId, data.value);
    return { ok: true };
  });

// ── Admin helpers ─────────────────────────────────────────────
async function requireAdmin(userId: string) {
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

export const adminGetCredits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.userId);
    const [balances, total] = await Promise.all([
      adminGetAllCreditBalances(),
      adminGetTotalCreditOutstanding(),
    ]);
    return { balances, total };
  });

export const adminGetUserLedger = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ user_id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    return adminGetUserCreditLedger(data.user_id);
  });

const adminCreditSchema = z.object({
  user_id: z.string().uuid(),
  amount: z.number().min(0.01),
  reason: z.string().min(1).max(500),
});

export const adminAddCreditFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => adminCreditSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    await adminAddCredit(data.user_id, data.amount, data.reason);
    return { ok: true };
  });

export const adminRemoveCreditFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => adminCreditSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireAdmin(context.userId);
    await adminRemoveCredit(data.user_id, data.amount, data.reason);
    return { ok: true };
  });
