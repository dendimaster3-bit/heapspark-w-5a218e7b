/**
 * Phase 11 §12: Heapspark credit — server helpers.
 * Credit is a rupee balance on a user's account, paid from referral rewards,
 * refunds, or goodwill. It is NOT cash and cannot be withdrawn.
 */
import type { Json } from "@/integrations/supabase/types";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface CreditLedgerEntry {
  id: string;
  amount_rs: number;
  source: string;
  note: string | null;
  created_at: string;
  expires_at: string | null;
}

/** Get the current credit balance for a user (sum of all rows). */
export async function getCreditBalance(userId: string): Promise<number> {
  const db = await adminClient();
  const { data } = await db
    .from("account_credits")
    .select("amount_rs")
    .eq("user_id", userId);
  return ((data ?? []) as { amount_rs: number }[]).reduce(
    (s, r) => s + Number(r.amount_rs),
    0,
  );
}

/** Get the full credit ledger (additions and uses) for a user. */
export async function getCreditLedger(
  userId: string,
): Promise<CreditLedgerEntry[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("account_credits")
    .select("id, amount_rs, source, note, created_at, expires_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as unknown as CreditLedgerEntry[];
}

/** Add credit to a user's account (goodwill, refund, etc.). */
export async function addCredit(
  userId: string,
  amountRs: number,
  source: string,
  note?: string,
): Promise<void> {
  const db = await adminClient();
  const settings = await getCreditSettings();
  let expiresAt: string | null = null;
  if (settings.credit_expiry_months != null) {
    const d = new Date();
    d.setMonth(d.getMonth() + settings.credit_expiry_months);
    expiresAt = d.toISOString();
  }
  await db.from("account_credits").insert({
    user_id: userId,
    amount_rs: amountRs,
    source,
    note: note ?? null,
    expires_at: expiresAt,
  });
}

/** Remove credit (admin, with reason). Inserts a negative row. */
export async function removeCredit(
  userId: string,
  amountRs: number,
  reason: string,
): Promise<void> {
  const db = await adminClient();
  await db.from("account_credits").insert({
    user_id: userId,
    amount_rs: -Math.abs(amountRs),
    source: "admin_remove",
    note: reason,
  });
}

export interface CreditSettings {
  credit_expiry_months: number | null;
}

export async function getCreditSettings(): Promise<CreditSettings> {
  const db = await adminClient();
  const { data } = await db
    .from("settings")
    .select("credit_expiry_months")
    .eq("id", 1)
    .maybeSingle();
  const s = (data ?? {}) as Record<string, unknown>;
  return {
    credit_expiry_months:
      s.credit_expiry_months != null ? Number(s.credit_expiry_months) : null,
  };
}

/**
 * Try to use credit for a payment. Returns the amount of credit applied and
 * the remaining amount that must go to the payment provider.
 * Credit is only taken when the payment completes (called from the callback).
 */
export async function applyCreditToPayment(
  userId: string,
  paymentId: string,
  totalAmountRs: number,
): Promise<{ creditApplied: number; remaining: number }> {
  const db = await adminClient();
  const balance = await getCreditBalance(userId);
  const creditApplied = Math.min(balance, totalAmountRs);
  const remaining = totalAmountRs - creditApplied;

  if (creditApplied > 0) {
    // Record the credit usage as a negative ledger row.
    await db.from("account_credits").insert({
      user_id: userId,
      amount_rs: -creditApplied,
      source: "checkout",
      note: `Applied to payment ${paymentId.slice(0, 8)}`,
    });
    // Record how much credit was used on the payment row.
    await db
      .from("payments")
      .update({ credit_used_rs: creditApplied })
      .eq("id", paymentId);
  }

  return { creditApplied, remaining };
}

/**
 * Auto-credit: when the "Pay my membership with my rewards" switch is on,
 * move available referral earnings to credit automatically.
 * Called from the daily cron and after reward release.
 */
export async function autoCreditAvailableRewards(
  userId: string,
): Promise<number> {
  const db = await adminClient();
  const { data: profile } = await db
    .from("profiles")
    .select("auto_credit_membership")
    .eq("id", userId)
    .maybeSingle();
  if (
    !(profile as { auto_credit_membership?: boolean } | null)
      ?.auto_credit_membership
  )
    return 0;

  // Auto-credit is immediate — pull from both pending and available rewards.
  // Credit is used at the next renewal and does not wait the 7-day payout hold.
  const { data: convertible } = await db
    .from("referral_earnings")
    .select("id, amount_rs")
    .eq("referrer_user_id", userId)
    .in("status", ["pending", "available"]);
  const earnings = (convertible ?? []) as { id: string; amount_rs: number }[];
  const total = earnings.reduce((s, e) => s + Number(e.amount_rs), 0);
  if (total <= 0) return 0;

  await db.from("account_credits").insert({
    user_id: userId,
    amount_rs: total,
    source: "auto_credit_membership",
    note: "Auto-credited from pending + available referral rewards",
  });
  for (const e of earnings) {
    await db
      .from("referral_earnings")
      .update({ status: "credited" })
      .eq("id", e.id);
  }
  return total;
}

// ── Admin: credits tab ─────────────────────────────────────────
export interface AdminCreditUserRow {
  user_id: string;
  full_name: string | null;
  email: string | null;
  balance: number;
}

export async function adminGetAllCreditBalances(): Promise<
  AdminCreditUserRow[]
> {
  const db = await adminClient();
  const { data } = await db
    .from("account_credits")
    .select("user_id, amount_rs");
  const rows = (data ?? []) as { user_id: string; amount_rs: number }[];
  const byUser = new Map<string, number>();
  for (const r of rows) {
    byUser.set(r.user_id, (byUser.get(r.user_id) ?? 0) + Number(r.amount_rs));
  }
  const userIds = Array.from(byUser.keys());
  const result: AdminCreditUserRow[] = [];
  if (userIds.length > 0) {
    const { data: profiles } = await db
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);
    const nameMap = new Map<string, string | null>();
    for (const p of (profiles ?? []) as {
      id: string;
      full_name: string | null;
    }[]) {
      nameMap.set(p.id, p.full_name);
    }
    for (const uid of userIds) {
      result.push({
        user_id: uid,
        full_name: nameMap.get(uid) ?? null,
        email: null,
        balance: byUser.get(uid) ?? 0,
      });
    }
  }
  return result;
}

export async function adminGetUserCreditLedger(
  userId: string,
): Promise<CreditLedgerEntry[]> {
  return getCreditLedger(userId);
}

export async function adminAddCredit(
  userId: string,
  amount: number,
  reason: string,
): Promise<void> {
  await addCredit(userId, amount, "admin_grant", reason);
}

export async function adminRemoveCredit(
  userId: string,
  amount: number,
  reason: string,
): Promise<void> {
  await removeCredit(userId, amount, reason);
}

export async function adminGetTotalCreditOutstanding(): Promise<number> {
  const db = await adminClient();
  const { data } = await db.from("account_credits").select("amount_rs");
  return ((data ?? []) as { amount_rs: number }[]).reduce(
    (s, r) => s + Number(r.amount_rs),
    0,
  );
}

/** Get the auto-credit flag for a user. */
export async function getAutoCreditFlag(userId: string): Promise<boolean> {
  const db = await adminClient();
  const { data } = await db
    .from("profiles")
    .select("auto_credit_membership")
    .eq("id", userId)
    .maybeSingle();
  return (
    (data as { auto_credit_membership?: boolean } | null)
      ?.auto_credit_membership === true
  );
}

/** Set the auto-credit flag for a user. */
export async function setAutoCreditFlag(
  userId: string,
  value: boolean,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("profiles")
    .update({ auto_credit_membership: value })
    .eq("id", userId);
}

/**
 * Monthly membership cost for a user who owns a business, for the
 * "Your rewards cover Rs X of your Rs Y monthly membership" display.
 * Returns null if the user has no active paid membership.
 */
export async function getMonthlyMembershipRs(
  userId: string,
): Promise<number | null> {
  const db = await adminClient();
  const { data: myBiz } = await db
    .from("businesses")
    .select("id")
    .eq("owner_id", userId)
    .limit(1)
    .maybeSingle();
  if (!myBiz) return null;
  const { data: membership } = await db
    .from("memberships")
    .select("plan, billing_cycle, locked_price_rs")
    .eq("business_id", (myBiz as { id: string }).id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const m = membership as {
    plan: string;
    billing_cycle: string | null;
    locked_price_rs: number | null;
  } | null;
  if (!m) return null;
  const plan = m.plan.toLowerCase();
  if (plan !== "spark" && plan !== "blaze") return null;
  if (m.locked_price_rs != null && m.locked_price_rs > 0) {
    return m.billing_cycle === "yearly"
      ? Number(m.locked_price_rs) / 12
      : Number(m.locked_price_rs);
  }
  const priceKey =
    plan === "spark"
      ? m.billing_cycle === "yearly"
        ? "spark_annual_rs"
        : "spark_monthly_rs"
      : m.billing_cycle === "yearly"
        ? "blaze_annual_rs"
        : "blaze_monthly_rs";
  const { data: s } = await db
    .from("settings")
    .select(priceKey)
    .eq("id", 1)
    .maybeSingle();
  const price = Number((s as Record<string, unknown> | null)?.[priceKey] ?? 0);
  return m.billing_cycle === "yearly" ? price / 12 : price;
}

/** Export ledger as CSV for admin. */
export function creditLedgerToCsv(entries: CreditLedgerEntry[]): string {
  const header = "Date,Source,Amount (Rs),Note";
  const rows = entries.map((e) => {
    const date = new Date(e.created_at).toISOString();
    const amount = Number(e.amount_rs).toFixed(2);
    const note = (e.note ?? "").replace(/"/g, '""');
    return `"${date}","${e.source}",${amount},"${note}"`;
  });
  return [header, ...rows].join("\n");
}
