/**
 * Phase 11 referral server helpers — core: settings, code generation, attribution.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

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

export interface ReferralSettings {
  referral_reward_spark_monthly_rs: number;
  referral_reward_spark_yearly_rs: number;
  referral_reward_blaze_monthly_rs: number;
  referral_reward_blaze_yearly_rs: number;
  referral_hold_days: number;
  referral_min_payout_rs: number;
  referral_cookie_days: number;
  referral_overdue_end_days: number;
  referral_max_months: number | null;
  referral_program_on: boolean;
}

export async function getReferralSettings(): Promise<ReferralSettings> {
  const db = await adminClient();
  const { data } = await db
    .from("settings")
    .select(
      "referral_reward_spark_monthly_rs, referral_reward_spark_yearly_rs, referral_reward_blaze_monthly_rs, referral_reward_blaze_yearly_rs, referral_hold_days, referral_min_payout_rs, referral_cookie_days, referral_overdue_end_days, referral_max_months, referral_program_on",
    )
    .eq("id", 1)
    .maybeSingle();
  const s = (data ?? {}) as Record<string, unknown>;
  return {
    referral_reward_spark_monthly_rs: Number(
      s.referral_reward_spark_monthly_rs ?? 100,
    ),
    referral_reward_spark_yearly_rs: Number(
      s.referral_reward_spark_yearly_rs ?? 1000,
    ),
    referral_reward_blaze_monthly_rs: Number(
      s.referral_reward_blaze_monthly_rs ?? 500,
    ),
    referral_reward_blaze_yearly_rs: Number(
      s.referral_reward_blaze_yearly_rs ?? 5000,
    ),
    referral_hold_days: Number(s.referral_hold_days ?? 30),
    referral_min_payout_rs: Number(s.referral_min_payout_rs ?? 500),
    referral_cookie_days: Number(s.referral_cookie_days ?? 60),
    referral_overdue_end_days: Number(s.referral_overdue_end_days ?? 30),
    referral_max_months:
      s.referral_max_months != null ? Number(s.referral_max_months) : null,
    referral_program_on: s.referral_program_on !== false,
  };
}

export interface ReferralCodeRecord {
  code: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  clicks: number;
  disabled: boolean;
  created_at: string;
}

export function generateReadableCode(name: string): string {
  const base = name
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 5)
    .padEnd(3, "X");
  const digits = Math.floor(100 + Math.random() * 900);
  return `${base}${digits}`;
}

export async function getOrCreateReferralCode(
  userId: string,
  fullName: string,
  email?: string | null,
  phone?: string | null,
): Promise<ReferralCodeRecord> {
  const db = await adminClient();
  const { data: existing } = await db
    .from("referral_codes")
    .select(
      "code, user_id, full_name, email, phone, clicks, disabled, created_at",
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) return existing as unknown as ReferralCodeRecord;

  let code = generateReadableCode(fullName);
  let attempts = 0;
  while (attempts < 20) {
    const { data: dup } = await db
      .from("referral_codes")
      .select("code")
      .eq("code", code)
      .maybeSingle();
    if (!dup) break;
    code = generateReadableCode(fullName);
    attempts++;
  }

  const { data: row, error } = await db
    .from("referral_codes")
    .insert({
      user_id: userId,
      code,
      full_name: fullName,
      email: email ?? null,
      phone: phone ?? null,
      clicks: 0,
      disabled: false,
    })
    .select(
      "code, user_id, full_name, email, phone, clicks, disabled, created_at",
    )
    .single();
  if (error || !row)
    throw new Error(`Failed to create referral code: ${error?.message}`);
  return row as unknown as ReferralCodeRecord;
}

export async function lookupCode(
  code: string,
): Promise<ReferralCodeRecord | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("referral_codes")
    .select(
      "code, user_id, full_name, email, phone, clicks, disabled, created_at",
    )
    .eq("code", code.toUpperCase())
    .maybeSingle();
  if (error || !data) return null;
  return data as unknown as ReferralCodeRecord;
}

export async function incrementCodeClicks(code: string): Promise<void> {
  const db = await adminClient();
  const { data: row } = await db
    .from("referral_codes")
    .select("clicks")
    .eq("code", code.toUpperCase())
    .maybeSingle();
  const clicks = ((row as { clicks?: number } | null)?.clicks ?? 0) + 1;
  await db
    .from("referral_codes")
    .update({ clicks })
    .eq("code", code.toUpperCase());
}

export interface AttributionResult {
  ok: boolean;
  reason?: string;
  referralId?: string;
}

export async function createAttribution(
  businessId: string,
  businessOwnerId: string,
  code: string,
  plan: string,
  billingCycle: string | null,
): Promise<AttributionResult> {
  const db = await adminClient();

  const { data: codeRow } = await db
    .from("referral_codes")
    .select("user_id, disabled")
    .eq("code", code.toUpperCase())
    .maybeSingle();
  if (!codeRow) return { ok: false, reason: "Code not found" };
  if ((codeRow as { disabled?: boolean }).disabled)
    return { ok: false, reason: "Code disabled" };

  const referrerUserId = (codeRow as { user_id: string }).user_id;
  if (referrerUserId === businessOwnerId)
    return { ok: false, reason: "Self-referral not allowed" };

  const { data: bus } = await db
    .from("businesses")
    .select("referred_by_code")
    .eq("id", businessId)
    .maybeSingle();
  if ((bus as { referred_by_code?: string } | null)?.referred_by_code) {
    return { ok: false, reason: "Already referred" };
  }

  // Self-referral: email/phone/bank match
  const { data: referrerProfile } = await db
    .from("profiles")
    .select("email, phone")
    .eq("id", referrerUserId)
    .maybeSingle();
  const { data: ownerProfile } = await db
    .from("profiles")
    .select("email, phone")
    .eq("id", businessOwnerId)
    .maybeSingle();
  const refEmail = (
    referrerProfile as { email?: string | null } | null
  )?.email?.toLowerCase();
  const ownerEmail = (
    ownerProfile as { email?: string | null } | null
  )?.email?.toLowerCase();
  const refPhone = (referrerProfile as { phone?: string | null } | null)?.phone;
  const ownerPhone = (ownerProfile as { phone?: string | null } | null)?.phone;
  if (refEmail && ownerEmail && refEmail === ownerEmail)
    return { ok: false, reason: "Self-referral not allowed" };
  if (refPhone && ownerPhone && refPhone === ownerPhone)
    return { ok: false, reason: "Self-referral not allowed" };

  const { data: refBank } = await db
    .from("payout_accounts")
    .select("account_number")
    .eq("user_id", referrerUserId)
    .maybeSingle();
  const { data: ownerBank } = await db
    .from("payout_accounts")
    .select("account_number")
    .eq("user_id", businessOwnerId)
    .maybeSingle();
  if (
    (refBank as { account_number?: string } | null)?.account_number &&
    (ownerBank as { account_number?: string } | null)?.account_number &&
    (refBank as { account_number: string }).account_number ===
      (ownerBank as { account_number: string }).account_number
  ) {
    return { ok: false, reason: "Self-referral not allowed" };
  }

  const { data: referral, error } = await db
    .from("referrals")
    .insert({
      referrer_user_id: referrerUserId,
      referred_user_id: businessOwnerId,
      referred_business_id: businessId,
      referral_code: code.toUpperCase(),
      status: "signed_up",
      plan,
      billing_cycle: billingCycle,
    })
    .select("id")
    .single();
  if (error || !referral)
    return { ok: false, reason: error?.message ?? "Insert failed" };

  await db
    .from("businesses")
    .update({ referred_by_code: code.toUpperCase() })
    .eq("id", businessId);

  return { ok: true, referralId: (referral as { id: string }).id };
}

export async function isSuperadmin(userId: string): Promise<boolean> {
  const db = await adminClient();
  const { data } = await db.rpc("has_role", {
    _user_id: userId,
    _role: "superadmin",
  });
  return !!data;
}
