/**
 * Phase 11 referral dashboard data + payouts + admin reads.
 */
import type { Json } from "@/integrations/supabase/types";
import {
  getReferralSettings,
  type ReferralCodeRecord,
  type ReferralSettings,
} from "./referral-core.server";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface PayoutAccountRow {
  id: string;
  user_id: string;
  account_holder_name: string | null;
  bank: string | null;
  account_number: string | null;
  iban: string | null;
  updated_at: string;
  blocked_until: string | null;
}

export async function getPayoutAccount(
  userId: string,
): Promise<PayoutAccountRow | null> {
  const db = await adminClient();
  const { data } = await db
    .from("payout_accounts")
    .select(
      "id, user_id, account_holder_name, bank, account_number, iban, updated_at, blocked_until",
    )
    .eq("user_id", userId)
    .maybeSingle();
  return (data as unknown as PayoutAccountRow) ?? null;
}

export async function savePayoutAccount(
  userId: string,
  details: {
    account_holder_name: string;
    bank: string;
    account_number: string;
    iban?: string;
  },
): Promise<PayoutAccountRow> {
  const db = await adminClient();
  const blockedUntil = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const { data, error } = await db
    .from("payout_accounts")
    .upsert({
      user_id: userId,
      account_holder_name: details.account_holder_name,
      bank: details.bank,
      account_number: details.account_number,
      iban: details.iban ?? null,
      updated_at: new Date().toISOString(),
      blocked_until: blockedUntil,
    })
    .select(
      "id, user_id, account_holder_name, bank, account_number, iban, updated_at, blocked_until",
    )
    .single();
  if (error || !data)
    throw new Error(`Failed to save payout account: ${error?.message}`);
  return data as unknown as PayoutAccountRow;
}

export interface ReferredBusinessRow {
  referral_id: string;
  business_id: string;
  business_name: string;
  business_slug: string;
  date_joined: string;
  plan: string | null;
  status: string;
  ended_at: string | null;
  end_reason: string | null;
  last_payment_at: string | null;
  next_renewal_at: string | null;
  total_earned_rs: number;
}

export interface EarningRow {
  id: string;
  business_name: string;
  period_label: string | null;
  amount_rs: number;
  status: string;
  available_at: string | null;
  created_at: string;
}

export interface PayoutRow {
  id: string;
  amount_rs: number;
  deductions_rs: number;
  status: string;
  bank_reference: string | null;
  paid_at: string | null;
  reject_reason: string | null;
  created_at: string;
}

export interface CreditLedgerEntryLite {
  id: string;
  amount_rs: number;
  source: string;
  note: string | null;
  created_at: string;
}

export interface ReferralDashboardData {
  code: ReferralCodeRecord | null;
  settings: ReferralSettings;
  clicks: number;
  businessesSignedUp: number;
  activePaying: number;
  expectedPerMonth: number;
  pendingRs: number;
  availableRs: number;
  paidOutRs: number;
  referrals: ReferredBusinessRow[];
  earnings: EarningRow[];
  payouts: PayoutRow[];
  payoutAccount: PayoutAccountRow | null;
  credits: number;
  creditLedger: CreditLedgerEntryLite[];
  autoCreditMembership: boolean;
  monthlyMembershipRs: number | null;
}

export async function getReferralDashboard(
  userId: string,
): Promise<ReferralDashboardData> {
  const db = await adminClient();
  const settings = await getReferralSettings();

  let { data: codeData } = await db
    .from("referral_codes")
    .select(
      "code, user_id, full_name, email, phone, clicks, disabled, created_at",
    )
    .eq("user_id", userId)
    .maybeSingle();

  // If user does not have a code yet, automatically generate one for them
  if (!codeData) {
    try {
      const { data: profile } = await db
        .from("profiles")
        .select("full_name, email")
        .eq("id", userId)
        .maybeSingle();
      const name =
        (profile as { full_name?: string | null })?.full_name || "MEMBER";
      const email = (profile as { email?: string | null })?.email || null;
      const { getOrCreateReferralCode } =
        await import("./referral-core.server");
      codeData = (await getOrCreateReferralCode(
        userId,
        name,
        email,
        null,
      )) as unknown as typeof codeData;
    } catch (err) {
      console.error("Auto-generate referral code error:", err);
    }
  }

  const code = (codeData as unknown as ReferralCodeRecord) ?? null;

  const { data: referralsRaw } = await db
    .from("referrals")
    .select(
      "id, referred_business_id, status, created_at, plan, billing_cycle, last_payment_at, next_renewal_at, ended_at, end_reason, total_earned_rs",
    )
    .eq("referrer_user_id", userId)
    .order("created_at", { ascending: false });
  const referrals = (referralsRaw ?? []) as {
    id: string;
    referred_business_id: string | null;
    status: string;
    created_at: string;
    plan: string | null;
    billing_cycle: string | null;
    last_payment_at: string | null;
    next_renewal_at: string | null;
    ended_at: string | null;
    end_reason: string | null;
    total_earned_rs: number;
  }[];

  const businessIds = referrals
    .map((r) => r.referred_business_id)
    .filter(Boolean) as string[];
  const businessMap = new Map<string, { name: string; slug: string }>();
  if (businessIds.length > 0) {
    const { data: businesses } = await db
      .from("businesses")
      .select("id, name, slug")
      .in("id", businessIds);
    for (const b of (businesses ?? []) as {
      id: string;
      name: string;
      slug: string;
    }[]) {
      businessMap.set(b.id, { name: b.name, slug: b.slug });
    }
  }

  const referredBusinesses: ReferredBusinessRow[] = referrals.map((r) => {
    const b = r.referred_business_id
      ? businessMap.get(r.referred_business_id)
      : null;
    return {
      referral_id: r.id,
      business_id: r.referred_business_id ?? "",
      business_name: b?.name ?? "Unknown",
      business_slug: b?.slug ?? "",
      date_joined: r.created_at,
      plan: r.plan,
      status: r.status,
      ended_at: r.ended_at,
      end_reason: r.end_reason,
      last_payment_at: r.last_payment_at,
      next_renewal_at: r.next_renewal_at,
      total_earned_rs: Number(r.total_earned_rs ?? 0),
    };
  });

  const { data: earningsRaw } = await db
    .from("referral_earnings")
    .select(
      "id, business_id, period_label, amount_rs, status, available_at, created_at",
    )
    .eq("referrer_user_id", userId)
    .order("created_at", { ascending: false });
  const earnings = (earningsRaw ?? []) as {
    id: string;
    business_id: string | null;
    period_label: string | null;
    amount_rs: number;
    status: string;
    available_at: string | null;
    created_at: string;
  }[];

  const earningsRows: EarningRow[] = earnings.map((e) => {
    const b = e.business_id ? businessMap.get(e.business_id) : null;
    return {
      id: e.id,
      business_name: b?.name ?? "Unknown",
      period_label: e.period_label,
      amount_rs: Number(e.amount_rs),
      status: e.status,
      available_at: e.available_at,
      created_at: e.created_at,
    };
  });

  const { data: payoutsRaw } = await db
    .from("referral_payouts")
    .select(
      "id, amount_rs, deductions_rs, status, bank_reference, paid_at, reject_reason, created_at",
    )
    .eq("referrer_user_id", userId)
    .order("created_at", { ascending: false });
  const payouts = (payoutsRaw ?? []) as PayoutRow[];

  const payoutAccount = await getPayoutAccount(userId);

  const { data: creditsRaw } = await db
    .from("account_credits")
    .select("amount_rs, source, note, created_at")
    .eq("user_id", userId);
  const creditsRows = (creditsRaw ?? []) as {
    amount_rs: number;
    source: string;
    note: string | null;
    created_at: string;
  }[];
  const credits = creditsRows.reduce((s, c) => s + Number(c.amount_rs), 0);
  const creditLedger = creditsRows
    .slice()
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .map((c, i) => ({
      id: `ledger-${i}`,
      amount_rs: Number(c.amount_rs),
      source: c.source,
      note: c.note,
      created_at: c.created_at,
    }));

  const { getAutoCreditFlag, getMonthlyMembershipRs } =
    await import("./credit.server");
  const [autoCreditMembership, monthlyMembershipRs] = await Promise.all([
    getAutoCreditFlag(userId),
    getMonthlyMembershipRs(userId),
  ]);

  const clicks = code?.clicks ?? 0;
  const businessesSignedUp = referrals.length;
  const activePaying = referrals.filter((r) => r.status === "active").length;
  const expectedPerMonth = referrals
    .filter((r) => r.status === "active")
    .reduce((sum, r) => {
      const plan = (r.plan ?? "").toLowerCase();
      const cycle = r.billing_cycle ?? "monthly";
      if (plan === "spark")
        return (
          sum +
          (cycle === "yearly"
            ? settings.referral_reward_spark_yearly_rs / 12
            : settings.referral_reward_spark_monthly_rs)
        );
      if (plan === "blaze")
        return (
          sum +
          (cycle === "yearly"
            ? settings.referral_reward_blaze_yearly_rs / 12
            : settings.referral_reward_blaze_monthly_rs)
        );
      return sum;
    }, 0);

  const pendingRs = earnings
    .filter((e) => e.status === "pending")
    .reduce((s, e) => s + Number(e.amount_rs), 0);
  const availableRs = earnings
    .filter((e) => e.status === "available")
    .reduce((s, e) => s + Number(e.amount_rs), 0);
  const paidOutRs = payouts
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + Number(p.amount_rs), 0);

  return {
    code,
    settings,
    clicks,
    businessesSignedUp,
    activePaying,
    expectedPerMonth,
    pendingRs,
    availableRs,
    paidOutRs,
    referrals: referredBusinesses,
    earnings: earningsRows,
    payouts,
    payoutAccount,
    credits,
    creditLedger,
    autoCreditMembership,
    monthlyMembershipRs,
  };
}

export async function requestPayout(
  userId: string,
): Promise<{ ok: boolean; reason?: string; payoutId?: string }> {
  const db = await adminClient();
  const settings = await getReferralSettings();
  const account = await getPayoutAccount(userId);
  if (!account?.account_number)
    return { ok: false, reason: "No payout account" };
  if (account.blocked_until && new Date(account.blocked_until) > new Date()) {
    return {
      ok: false,
      reason: "Payout blocked for 7 days after account change",
    };
  }

  const { data: availableEarnings } = await db
    .from("referral_earnings")
    .select("id, amount_rs")
    .eq("referrer_user_id", userId)
    .eq("status", "available");
  const available = (availableEarnings ?? []) as {
    id: string;
    amount_rs: number;
  }[];
  const totalAvailable = available.reduce((s, e) => s + Number(e.amount_rs), 0);
  if (totalAvailable < settings.referral_min_payout_rs)
    return { ok: false, reason: "Below minimum payout" };

  const { data: deductions } = await db
    .from("referral_earnings")
    .select("amount_rs")
    .eq("referrer_user_id", userId)
    .eq("status", "deduction");
  const totalDeductions = (
    (deductions ?? []) as { amount_rs: number }[]
  ).reduce((s, e) => s + Math.abs(Number(e.amount_rs)), 0);
  const payoutAmount = totalAvailable - totalDeductions;
  if (payoutAmount <= 0) return { ok: false, reason: "Nothing to pay" };

  const { data: payout, error } = await db
    .from("referral_payouts")
    .insert({
      referrer_user_id: userId,
      amount_rs: payoutAmount,
      deductions_rs: totalDeductions,
      status: "requested",
      bank_snapshot: {
        account_holder_name: account.account_holder_name,
        bank: account.bank,
        account_number: account.account_number,
        iban: account.iban,
      } as unknown as Json,
    })
    .select("id")
    .single();
  if (error || !payout) return { ok: false, reason: error?.message };

  const payoutId = (payout as { id: string }).id;
  for (const e of available) {
    await db
      .from("referral_earnings")
      .update({ status: "in_payout", payout_id: payoutId })
      .eq("id", e.id);
  }
  return { ok: true, payoutId };
}

export async function convertToCredit(userId: string): Promise<{
  ok: boolean;
  reason?: string;
  amount?: number;
  receiptId?: string;
  receiptDate?: string;
}> {
  const db = await adminClient();
  // Credit conversion is immediate — no hold. Pull from both pending and
  // available earnings. Only bank-transfer payouts wait the 7-day hold.
  const { data: convertible } = await db
    .from("referral_earnings")
    .select("id, amount_rs")
    .eq("referrer_user_id", userId)
    .in("status", ["pending", "available"]);
  const earnings = (convertible ?? []) as { id: string; amount_rs: number }[];
  const total = earnings.reduce((s, e) => s + Number(e.amount_rs), 0);
  if (total <= 0) return { ok: false, reason: "Nothing available" };

  const receiptId = `HS-CR-${Date.now().toString(36).toUpperCase()}`;
  const receiptDate = new Date().toISOString();

  await db.from("account_credits").insert({
    user_id: userId,
    amount_rs: total,
    source: "referral_credit",
  });
  for (const e of earnings) {
    await db
      .from("referral_earnings")
      .update({ status: "credited" })
      .eq("id", e.id);
  }
  return { ok: true, amount: total, receiptId, receiptDate };
}

// ── Admin reads ───────────────────────────────────────────────
export interface AdminPayoutRow {
  id: string;
  referrer_user_id: string;
  referrer_name: string;
  amount_rs: number;
  deductions_rs: number;
  status: string;
  bank_snapshot: Json | null;
  bank_reference: string | null;
  paid_at: string | null;
  reject_reason: string | null;
  created_at: string;
}

export async function adminGetPayoutQueue(): Promise<AdminPayoutRow[]> {
  const db = await adminClient();
  const { data } = await db
    .from("referral_payouts")
    .select(
      "id, referrer_user_id, amount_rs, deductions_rs, status, bank_snapshot, bank_reference, paid_at, reject_reason, created_at",
    )
    .in("status", ["requested"])
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as Omit<AdminPayoutRow, "referrer_name">[];
  const userIds = rows.map((r) => r.referrer_user_id);
  const nameMap = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: profiles } = await db
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);
    for (const p of (profiles ?? []) as {
      id: string;
      full_name: string | null;
    }[]) {
      nameMap.set(p.id, p.full_name ?? "Unknown");
    }
  }
  return rows.map((r) => ({
    ...r,
    referrer_name: nameMap.get(r.referrer_user_id) ?? "Unknown",
  }));
}

export async function adminMarkPayoutPaid(
  payoutId: string,
  bankReference: string,
  transferDate: string,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("referral_payouts")
    .update({
      status: "paid",
      bank_reference: bankReference,
      paid_at: transferDate,
    })
    .eq("id", payoutId);
  await db
    .from("referral_earnings")
    .update({ status: "paid" })
    .eq("payout_id", payoutId);
}

export async function adminRejectPayout(
  payoutId: string,
  reason: string,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("referral_payouts")
    .update({ status: "rejected", reject_reason: reason })
    .eq("id", payoutId);
  await db
    .from("referral_earnings")
    .update({ status: "available", payout_id: null })
    .eq("payout_id", payoutId);
}

export interface AdminReferralRow {
  id: string;
  referrer_user_id: string;
  referred_user_id: string | null;
  referred_business_id: string | null;
  referral_code: string | null;
  status: string;
  plan: string | null;
  billing_cycle: string | null;
  created_at: string;
  last_payment_at: string | null;
  next_renewal_at: string | null;
  ended_at: string | null;
  end_reason: string | null;
  total_earned_rs: number;
}

export async function adminGetAllReferrals(): Promise<AdminReferralRow[]> {
  const db = await adminClient();
  const { data } = await db
    .from("referrals")
    .select(
      "id, referrer_user_id, referred_user_id, referred_business_id, referral_code, status, plan, billing_cycle, created_at, last_payment_at, next_renewal_at, ended_at, end_reason, total_earned_rs",
    )
    .order("created_at", { ascending: false });
  return (data ?? []) as unknown as AdminReferralRow[];
}

export async function adminEndReferral(
  referralId: string,
  reason: string,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("referrals")
    .update({
      status: "ended",
      ended_at: new Date().toISOString(),
      end_reason: reason,
    })
    .eq("id", referralId);
}

export async function adminDisableCode(code: string): Promise<void> {
  const db = await adminClient();
  await db
    .from("referral_codes")
    .update({ disabled: true })
    .eq("code", code.toUpperCase());
}

export interface AdminReferrerRow {
  code: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  clicks: number;
  disabled: boolean;
  created_at: string;
}

export async function adminGetReferrers(): Promise<AdminReferrerRow[]> {
  const db = await adminClient();
  const { data } = await db
    .from("referral_codes")
    .select("code, user_id, full_name, email, clicks, disabled, created_at")
    .order("created_at", { ascending: false });
  return (data ?? []) as unknown as AdminReferrerRow[];
}

export interface AdminStatusChangeRow {
  id: string;
  referrer_user_id: string;
  referred_business_id: string | null;
  referral_code: string | null;
  status: string;
  end_reason: string | null;
  ended_at: string | null;
  created_at: string;
}

export async function adminGetStatusChanges(): Promise<AdminStatusChangeRow[]> {
  const db = await adminClient();
  const { data } = await db
    .from("referrals")
    .select(
      "id, referrer_user_id, referred_business_id, referral_code, status, end_reason, ended_at, created_at",
    )
    .in("status", ["overdue", "ended"])
    .order("ended_at", { ascending: false });
  return (data ?? []) as unknown as AdminStatusChangeRow[];
}

export interface AdminOwedEntry {
  pending: number;
  available: number;
  deductions: number;
}

export async function adminGetOwedSummary(): Promise<
  Map<string, AdminOwedEntry>
> {
  const db = await adminClient();
  const { data: earnings } = await db
    .from("referral_earnings")
    .select("referrer_user_id, amount_rs, status");
  const rows = (earnings ?? []) as {
    referrer_user_id: string;
    amount_rs: number;
    status: string;
  }[];
  const byUser = new Map<string, AdminOwedEntry>();
  for (const e of rows) {
    const entry = byUser.get(e.referrer_user_id) ?? {
      pending: 0,
      available: 0,
      deductions: 0,
    };
    if (e.status === "pending") entry.pending += Number(e.amount_rs);
    else if (e.status === "available") entry.available += Number(e.amount_rs);
    else if (e.status === "deduction")
      entry.deductions += Math.abs(Number(e.amount_rs));
    byUser.set(e.referrer_user_id, entry);
  }
  return byUser;
}
