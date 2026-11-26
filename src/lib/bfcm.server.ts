/**
 * BFCM offer server helpers — claim submission + live spot count.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const BFCM_TOTAL_SPOTS = 100;
export const BFCM_START = "2026-11-27T00:00:00+04:00"; // Mauritius time
export const BFCM_END = "2026-11-30T23:59:59+04:00";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key)
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface BfcmStatus {
  claimed: number;
  remaining: number;
  total: number;
  soldOut: boolean;
}

/** Public read of how many spots have been claimed. */
export async function getBfcmStatus(): Promise<BfcmStatus> {
  const supabase = makePublishableClient();
  const { count } = await supabase
    .from("bfcm_claims")
    .select("id", { count: "exact", head: true });
  const claimed = count ?? 0;
  const remaining = Math.max(BFCM_TOTAL_SPOTS - claimed, 0);
  return {
    claimed,
    remaining,
    total: BFCM_TOTAL_SPOTS,
    soldOut: remaining === 0,
  };
}

export interface BfcmClaimInput {
  business_name: string;
  email: string;
  whatsapp?: string;
  referral_code?: string;
  ip?: string;
}

export async function submitBfcmClaim(
  input: BfcmClaimInput,
): Promise<{ ok: boolean; error?: string; claimed?: number }> {
  const db = await adminClient();

  // Enforce the 100-spot cap server-side.
  const { count } = await db
    .from("bfcm_claims")
    .select("id", { count: "exact", head: true });
  if ((count ?? 0) >= BFCM_TOTAL_SPOTS)
    return { ok: false, error: "All 100 spots have been claimed." };

  // Prevent duplicate claims by the same email.
  const { data: dup } = await db
    .from("bfcm_claims")
    .select("id")
    .eq("email", input.email.trim().toLowerCase())
    .maybeSingle();
  if (dup)
    return {
      ok: false,
      error: "You've already claimed this offer with that email.",
    };

  const { error } = await db.from("bfcm_claims").insert({
    business_name: input.business_name.trim().slice(0, 200),
    email: input.email.trim().toLowerCase().slice(0, 200),
    whatsapp: input.whatsapp?.trim().slice(0, 30) || null,
    referral_code: input.referral_code?.trim().slice(0, 50) || null,
    ip: input.ip ?? null,
  });
  if (error) return { ok: false, error: error.message };

  const { count: newCount } = await db
    .from("bfcm_claims")
    .select("id", { count: "exact", head: true });
  return { ok: true, claimed: newCount ?? 0 };
}
