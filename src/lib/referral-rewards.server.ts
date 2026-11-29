/**
 * Phase 11 referral rewards + cancellation tracking.
 * Called from the payment callback and the daily cron.
 */
import { getReferralSettings } from "./referral-core.server";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface RewardResult {
  created: boolean;
  amountRs?: number;
  reason?: string;
}

/**
 * On a paid membership payment, insert one referral_earnings row.
 * Only Spark/Blaze membership payments earn rewards. One reward per payment.
 */
export async function processReferralReward(
  paymentId: string,
  businessId: string,
  plan: string,
  billingCycle: string,
  paidAt: Date,
): Promise<RewardResult> {
  const db = await adminClient();
  const settings = await getReferralSettings();
  if (!settings.referral_program_on)
    return { created: false, reason: "Program off" };

  const p = plan.toLowerCase();
  if (p !== "spark" && p !== "blaze")
    return { created: false, reason: "Plan not eligible" };

  // Check if this is a legacy member (legacy_plan = true on the business).
  // Legacy members keep their old reward rates (monthly/yearly amounts);
  // new yearly-plan members earn the flat yearly rate regardless of cycle.
  const { data: bizRow } = await db
    .from("businesses")
    .select("legacy_plan, legacy_plan_name")
    .eq("id", businessId)
    .maybeSingle();
  const isLegacy = !!(bizRow as { legacy_plan?: boolean } | null)?.legacy_plan;

  const { data: referral } = await db
    .from("referrals")
    .select("id, referrer_user_id, status")
    .eq("referred_business_id", businessId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!referral) return { created: false, reason: "No referral" };

  const ref = referral as { id: string; referrer_user_id: string };

  if (settings.referral_max_months != null) {
    const { count } = await db
      .from("referral_earnings")
      .select("id", { count: "exact", head: true })
      .eq("referral_id", ref.id)
      .neq("status", "cancelled");
    if ((count ?? 0) >= settings.referral_max_months) {
      return { created: false, reason: "Max months reached" };
    }
  }

  const { data: existing } = await db
    .from("referral_earnings")
    .select("id")
    .eq("payment_id", paymentId)
    .maybeSingle();
  if (existing) return { created: false, reason: "Already rewarded" };

  let amountRs = 0;
  if (p === "spark") {
    if (isLegacy) {
      amountRs =
        billingCycle === "yearly"
          ? settings.referral_reward_spark_yearly_rs
          : settings.referral_reward_spark_monthly_rs;
    } else {
      // New yearly plan: flat Rs 100 per yearly payment.
      amountRs = settings.referral_reward_spark_yearly_rs;
    }
  } else {
    if (isLegacy) {
      amountRs =
        billingCycle === "yearly"
          ? settings.referral_reward_blaze_yearly_rs
          : settings.referral_reward_blaze_monthly_rs;
    } else {
      // New yearly plan: flat Rs 900 per yearly payment.
      amountRs = settings.referral_reward_blaze_yearly_rs;
    }
  }
  if (amountRs <= 0) return { created: false, reason: "Zero reward" };

  const availableAt = new Date(
    paidAt.getTime() + settings.referral_hold_days * 24 * 60 * 60 * 1000,
  );

  const { error } = await db.from("referral_earnings").insert({
    referral_id: ref.id,
    referrer_user_id: ref.referrer_user_id,
    business_id: businessId,
    payment_id: paymentId,
    amount_rs: amountRs,
    plan: p,
    billing_cycle: isLegacy ? billingCycle : "yearly",
    period_label: `${p} ${isLegacy ? billingCycle : "yearly"}`,
    status: "pending",
    available_at: availableAt.toISOString(),
  });
  if (error) return { created: false, reason: error.message };

  // Set referral to active, update last_payment + next_renewal
  const nextRenewal =
    (isLegacy ? billingCycle : "yearly") === "yearly"
      ? new Date(paidAt.getTime() + 365 * 24 * 60 * 60 * 1000)
      : new Date(paidAt.getTime() + 30 * 24 * 60 * 60 * 1000);

  await db
    .from("referrals")
    .update({
      status: "active",
      last_payment_at: paidAt.toISOString(),
      next_renewal_at: nextRenewal.toISOString(),
      plan: p,
      billing_cycle: isLegacy ? billingCycle : "yearly",
      total_earned_rs: (await getTotalEarned(db, ref.id)) + amountRs,
    })
    .eq("id", ref.id);

  return { created: true, amountRs };
}

async function getTotalEarned(
  db: Awaited<ReturnType<typeof adminClient>>,
  referralId: string,
): Promise<number> {
  const { data } = await db
    .from("referral_earnings")
    .select("amount_rs, status")
    .eq("referral_id", referralId)
    .neq("status", "cancelled");
  return ((data ?? []) as { amount_rs: number }[]).reduce(
    (s, e) => s + Number(e.amount_rs),
    0,
  );
}

export async function checkOverdueReferrals(): Promise<number> {
  const db = await adminClient();
  const settings = await getReferralSettings();
  const now = new Date();
  const overdueThreshold = new Date(
    now.getTime() - settings.referral_overdue_end_days * 24 * 60 * 60 * 1000,
  );
  let count = 0;

  const { data: active } = await db
    .from("referrals")
    .select(
      "id, referrer_user_id, referred_business_id, next_renewal_at, status",
    )
    .in("status", ["active", "overdue"])
    .not("next_renewal_at", "is", null)
    .lt("next_renewal_at", now.toISOString());

  if (active) {
    for (const r of active as {
      id: string;
      next_renewal_at: string;
      status: string;
    }[]) {
      const nextRenewal = new Date(r.next_renewal_at);
      if (nextRenewal < overdueThreshold) {
        await db
          .from("referrals")
          .update({
            status: "ended",
            ended_at: now.toISOString(),
            end_reason: "unpaid",
          })
          .eq("id", r.id);
        count++;
      } else if (r.status !== "overdue") {
        await db.from("referrals").update({ status: "overdue" }).eq("id", r.id);
        count++;
      }
    }
  }

  return count;
}

export async function endReferral(
  businessId: string,
  reason: string,
): Promise<void> {
  const db = await adminClient();
  const { data: referral } = await db
    .from("referrals")
    .select("id")
    .eq("referred_business_id", businessId)
    .in("status", ["active", "overdue", "signed_up"])
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!referral) return;
  await db
    .from("referrals")
    .update({
      status: "ended",
      ended_at: new Date().toISOString(),
      end_reason: reason,
    })
    .eq("id", (referral as { id: string }).id);
}

export async function reactivateReferral(businessId: string): Promise<void> {
  const db = await adminClient();
  const { data: referral } = await db
    .from("referrals")
    .select("id, end_reason")
    .eq("referred_business_id", businessId)
    .eq("status", "ended")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!referral) return;
  const r = referral as { id: string; end_reason: string };
  if (r.end_reason === "manual") return;
  await db
    .from("referrals")
    .update({ status: "active", ended_at: null, end_reason: null })
    .eq("id", r.id);
}

export async function releaseAvailableRewards(): Promise<number> {
  const db = await adminClient();
  const now = new Date().toISOString();
  const { data } = await db
    .from("referral_earnings")
    .update({ status: "available" })
    .eq("status", "pending")
    .lt("available_at", now)
    .select("id");
  return (data ?? []).length;
}
