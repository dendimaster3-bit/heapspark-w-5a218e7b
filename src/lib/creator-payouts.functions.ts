import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/* eslint-disable @typescript-eslint/no-explicit-any */

async function requireSuperadmin(userId: string) {
  const { isSuperadmin } = await import("./phase2c.server");
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

export interface CreatorPayoutRow {
  profile_id: string;
  display_name: string;
  user_id: string;
  email: string | null;
  pending_rs: number;
  available_rs: number;
  bank_holder: string | null;
  bank_name: string | null;
  account_number: string | null;
  iban: string | null;
}

export const getCreatorPayoutsToSettle = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    // Get all non-archived creator profiles with earnings.
    const { data: profiles } = await db
      .from("creator_profiles")
      .select("id, user_id, display_name")
      .eq("archived", false);

    if (!profiles || profiles.length === 0) return [] as CreatorPayoutRow[];

    // Get user emails from auth.
    const { data: users } = await db.auth.admin.listUsers();
    const emailMap = new Map<string, string>();
    for (const u of users?.users ?? []) {
      emailMap.set(u.id, u.email ?? "");
    }

    // Get earnings for each creator.
    const results: CreatorPayoutRow[] = [];
    for (const p of profiles) {
      const { data: earnings } = await db
        .from("referral_earnings")
        .select("amount_rs, status")
        .eq("referrer_user_id", p.user_id)
        .in("source", ["creator_task", "creator_bonus", "challenge"])
        .in("status", ["pending", "available"]);

      const pending = (earnings || [])
        .filter((e: any) => e.status === "pending")
        .reduce((s: number, e: any) => s + Number(e.amount_rs), 0);
      const available = (earnings || [])
        .filter((e: any) => e.status === "available")
        .reduce((s: number, e: any) => s + Number(e.amount_rs), 0);

      if (pending + available > 0) {
        // Get payout account.
        const { data: acct } = await db
          .from("payout_accounts")
          .select("account_holder, bank_name, account_number, iban")
          .eq("user_id", p.user_id)
          .maybeSingle();

        results.push({
          profile_id: p.id,
          display_name: p.display_name,
          user_id: p.user_id,
          email: emailMap.get(p.user_id) ?? null,
          pending_rs: pending,
          available_rs: available,
          bank_holder: acct?.account_holder ?? null,
          bank_name: acct?.bank_name ?? null,
          account_number: acct?.account_number ?? null,
          iban: acct?.iban ?? null,
        });
      }
    }

    return results;
  });

const markPaidSchema = z.object({
  user_id: z.string(),
  amount_rs: z.number().min(0),
});

export const markCreatorPayoutPaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => markPaidSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    // Move all available earnings for this user to paid status.
    const { data: earnings } = await db
      .from("referral_earnings")
      .select("id, amount_rs")
      .eq("referrer_user_id", data.user_id)
      .in("source", ["creator_task", "creator_bonus", "challenge"])
      .eq("status", "available");

    const ids = (earnings || []).map((e: any) => e.id);
    if (ids.length === 0)
      throw new Error("No available earnings to mark paid.");

    await db
      .from("referral_earnings")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .in("id", ids);

    // Audit log entry.
    await db.from("audit_log").insert({
      actor_id: context.userId,
      action: "creator_payout_paid",
      details: {
        user_id: data.user_id,
        amount_rs: data.amount_rs,
        earning_ids: ids,
      },
    });

    return { ok: true, paid_count: ids.length };
  });
