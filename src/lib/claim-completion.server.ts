/**
 * Claim completion helper — called from the payment callback when a
 * membership payment is paid for a business that has an approved
 * community claim. Sets the owner, marks the business as claimed,
 * and awards the contributor Rs 100 credit (one-time, per business).
 */
async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function completeClaimOnPayment(
  businessId: string,
  newOwnerId: string,
): Promise<void> {
  const db = await adminClient();

  // Check if this business has an approved claim
  const { data: claim } = await db
    .from("business_claims")
    .select("id, user_id, business_id, status")
    .eq("business_id", businessId)
    .eq("status", "approved")
    .order("reviewed_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!claim) return;

  const c = claim as { id: string; user_id: string; business_id: string };

  // Set the business as claimed with the new owner
  await db
    .from("businesses")
    .update({
      owner_id: newOwnerId,
      is_claimed: true,
      claim_status: "claimed",
    })
    .eq("id", businessId);

  // Award the contributor Rs 100 credit, unless they are the claimer
  // or share the claimer's email/phone (self-referral guard).
  const { data: biz } = await db
    .from("businesses")
    .select("added_by_user_id")
    .eq("id", businessId)
    .maybeSingle();
  const contributorId = (biz as { added_by_user_id?: string } | null)
    ?.added_by_user_id;

  if (!contributorId || contributorId === c.user_id) return;

  // Email/phone overlap check
  const { data: profiles } = await db
    .from("profiles")
    .select("id, email, phone")
    .in("id", [contributorId, c.user_id]);
  const pMap = new Map<
    string,
    { email: string | null; phone: string | null }
  >();
  for (const p of (profiles ?? []) as {
    id: string;
    email: string | null;
    phone: string | null;
  }[]) {
    pMap.set(p.id, { email: p.email, phone: p.phone });
  }
  const contribP = pMap.get(contributorId);
  const claimerP = pMap.get(c.user_id);
  const emailMatch =
    !!contribP?.email && !!claimerP?.email && contribP.email === claimerP.email;
  const phoneMatch =
    !!contribP?.phone && !!claimerP?.phone && contribP.phone === claimerP.phone;
  if (emailMatch || phoneMatch) return;

  // One-time per business
  const { data: existingCredit } = await db
    .from("account_credits")
    .select("id")
    .eq("user_id", contributorId)
    .eq("source", "contributor_bonus")
    .eq("note", `claim:${businessId}`)
    .maybeSingle();
  if (existingCredit) return;

  const { addCredit } = await import("@/lib/credit.server");
  await addCredit(
    contributorId,
    100,
    "contributor_bonus",
    `claim:${businessId}`,
  );
}