/**
 * Phase 15b: invite-to-claim server helpers.
 * A contributor adds a business + the owner's contact, then we email the owner
 * a claim link. When the owner upgrades to Spark/Blaze, the contributor earns
 * recurring monthly referral rewards via the payment callback.
 */
import type { Database } from "@/integrations/supabase/types";
import { getOrCreateReferralCode, isSuperadmin } from "./referral-core.server";
import { notify, notifySuperadmins } from "./notifications.server";
import { getCommunitySettings } from "./community.server";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface InviteBusinessInput {
  name: string;
  category_slug: string;
  subcategory?: string;
  district_slug: string;
  locality_slug: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  photo_url?: string;
  owner_name: string;
  owner_email: string;
  owner_phone?: string;
}

export interface InviteBusinessResult {
  ok: boolean;
  error?: string;
  business_id?: string;
  invite_link?: string;
}

function randomToken(): string {
  return (
    Math.random().toString(36).slice(2) + Date.now().toString(36)
  ).toUpperCase();
}

/**
 * Create the business (unclaimed, community-added), store the owner contact,
 * attach the contributor's referral code, and email the owner a claim link.
 */
export async function inviteBusinessToClaim(
  userId: string,
  input: InviteBusinessInput,
): Promise<InviteBusinessResult> {
  const db = await adminClient();
  const settings = await getCommunitySettings();
  if (!settings.community_add_on)
    return { ok: false, error: "Community submissions are off." };

  // Self-referral guard: contributor email/phone must not match owner contact.
  const { data: myProfile } = await db
    .from("profiles")
    .select("email, phone, full_name")
    .eq("id", userId)
    .maybeSingle();
  const mp = (myProfile ?? {}) as {
    email?: string | null;
    phone?: string | null;
    full_name?: string | null;
  };
  if (mp.email && input.owner_email.toLowerCase() === mp.email.toLowerCase())
    return { ok: false, error: "You cannot invite yourself." };
  if (mp.phone && input.owner_phone && mp.phone === input.owner_phone)
    return { ok: false, error: "You cannot invite yourself." };

  // Duplicate check on business name
  const { checkDuplicates } = await import("./community.server");
  const { matches } = await checkDuplicates(
    input.name,
    input.phone ?? input.whatsapp,
    input.district_slug,
  );
  if (matches.length > 0)
    return { ok: false, error: "This business is already on Heapspark." };

  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${slugBase}-${Math.random().toString(36).slice(2, 6)}`;
  const inviteToken = randomToken();

  const { makeNameKey, makePhoneKey } = await import("./community.server");
  const nameKey = makeNameKey(input.name);
  const phoneKey = input.phone
    ? makePhoneKey(input.phone)
    : input.whatsapp
      ? makePhoneKey(input.whatsapp)
      : null;

  const { data: biz, error: bizErr } = await db
    .from("businesses")
    .insert({
      name: input.name,
      slug,
      category_slug: input.category_slug,
      district_slug: input.district_slug,
      locality_slug: input.locality_slug,
      address: input.address ?? null,
      phone: input.phone ?? null,
      whatsapp: input.whatsapp ?? null,
      website: input.website ?? null,
      gallery: input.photo_url ? [input.photo_url] : null,
      is_claimed: false,
      claim_status: "unclaimed",
      status: "active",
      added_via: "community",
      added_by_user_id: userId,
      name_key: nameKey,
      phone_key: phoneKey,
      owner_name: input.owner_name,
      owner_email: input.owner_email,
      owner_phone: input.owner_phone ?? null,
    })
    .select("id")
    .single();
  if (bizErr || !biz)
    return {
      ok: false,
      error: bizErr?.message ?? "Failed to create business.",
    };
  const businessId = biz.id;

  // Attach referral code + create referrals row
  try {
    await getOrCreateReferralCode(
      userId,
      mp.full_name ?? "Contributor",
      mp.email,
      mp.phone,
    );
    const { data: codeRow } = await db
      .from("referral_codes")
      .select("code")
      .eq("user_id", userId)
      .maybeSingle();
    if (codeRow) {
      const code = codeRow.code;
      await db.from("referrals").insert({
        referrer_user_id: userId,
        referred_business_id: businessId,
        referral_code: code,
        status: "signed_up",
      });
      await db
        .from("businesses")
        .update({ referred_by_code: code })
        .eq("id", businessId);
    }
  } catch (e) {
    console.error("[invite] referral setup error", e);
  }

  // Community submission record with invite token
  await db.from("community_submissions").insert({
    business_id: businessId,
    user_id: userId,
    business_name: input.name,
    category_slug: input.category_slug,
    subcategory: input.subcategory ?? null,
    district_slug: input.district_slug,
    locality_slug: input.locality_slug,
    address: input.address ?? null,
    phone: input.phone ?? null,
    whatsapp: input.whatsapp ?? null,
    website: input.website ?? null,
    photo_url: input.photo_url ?? null,
    status: "approved",
    is_trusted: true,
    owner_name: input.owner_name,
    owner_email: input.owner_email,
    owner_phone: input.owner_phone ?? null,
    invite_sent_at: new Date().toISOString(),
    invite_token: inviteToken,
  });

  const inviteLink = `https://heapspark.com/claim-business?token=${inviteToken}`;

  // Email the owner via HighLevel (best-effort)
  try {
    await sendOwnerInviteEmail({
      email: input.owner_email,
      ownerName: input.owner_name,
      businessName: input.name,
      inviteLink,
    });
  } catch (e) {
    console.error("[invite] email error", e);
  }

  await notifySuperadmins({
    event: "community_invite",
    title: "Business invited to claim",
    body: `${input.name} was added by a contributor and an invite was sent to ${input.owner_email}.`,
    link: `/business/${slug}`,
  });

  return { ok: true, business_id: businessId, invite_link: inviteLink };
}

interface EmailArgs {
  email: string;
  ownerName: string;
  businessName: string;
  inviteLink: string;
}

async function sendOwnerInviteEmail(args: EmailArgs): Promise<void> {
  const token = process.env.CRM_PRIVATE_TOKEN;
  if (!token) return;
  const locId = import.meta.env.VITE_GHL_LOCATION_ID ?? "0EcSh6i97ofu8mXauM0m";

  const upsertRes = await fetch(
    "https://services.leadconnectorhq.com/contacts/upsert",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Version: "2021-07-28",
      },
      body: JSON.stringify({
        locationId: locId,
        email: args.email,
        firstName: args.ownerName,
        customField: {
          hs_event: "invite_claim",
          hs_title: `Claim ${args.businessName} on Heapspark`,
          hs_body: `Your business ${args.businessName} is on Heapspark. Claim it free: ${args.inviteLink}`,
          hs_invite_link: args.inviteLink,
          hs_business_name: args.businessName,
        },
      }),
    },
  );
  if (!upsertRes.ok) return;
  const upsertJson = (await upsertRes.json()) as { contact?: { id?: string } };
  const contactId = upsertJson.contact?.id;
  if (!contactId) return;
  await fetch(
    `https://services.leadconnectorhq.com/contacts/${contactId}/tags`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Version: "2021-07-28",
      },
      body: JSON.stringify({ locationId: locId, tags: ["hs-invite-claim"] }),
    },
  );
}

/**
 * Look up a business by invite token (for the claim landing page).
 */
export async function getBusinessByInviteToken(token: string): Promise<{
  ok: boolean;
  business_id?: string;
  business_name?: string;
  slug?: string;
  owner_name?: string;
  owner_email?: string;
}> {
  const db = await adminClient();
  const { data } = await db
    .from("community_submissions")
    .select("business_id, business_name, owner_name, owner_email")
    .eq("invite_token", token.toUpperCase())
    .maybeSingle();
  if (!data) return { ok: false };
  const row = data as {
    business_id: string | null;
    business_name: string;
    owner_name: string | null;
    owner_email: string | null;
  };
  if (!row.business_id) return { ok: false };
  const { data: biz } = await db
    .from("businesses")
    .select("slug, claim_status")
    .eq("id", row.business_id)
    .maybeSingle();
  const b = biz as { slug: string; claim_status: string | null } | null;
  return {
    ok: true,
    business_id: row.business_id,
    business_name: row.business_name,
    slug: b?.slug ?? "",
    owner_name: row.owner_name ?? undefined,
    owner_email: row.owner_email ?? undefined,
  };
}

/**
 * Resend the invite email to the owner (from contributor dashboard).
 */
export async function resendInvite(
  userId: string,
  businessId: string,
): Promise<{ ok: boolean; error?: string; invite_link?: string }> {
  const db = await adminClient();
  const { data: sub } = await db
    .from("community_submissions")
    .select("invite_token, owner_email, owner_name, business_name")
    .eq("business_id", businessId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!sub) return { ok: false, error: "Submission not found." };
  const row = sub as {
    invite_token: string | null;
    owner_email: string | null;
    owner_name: string | null;
    business_name: string;
  };
  if (!row.invite_token || !row.owner_email)
    return { ok: false, error: "No invite on file." };

  const inviteLink = `https://heapspark.com/claim-business?token=${row.invite_token}`;
  try {
    await sendOwnerInviteEmail({
      email: row.owner_email,
      ownerName: row.owner_name ?? "Business Owner",
      businessName: row.business_name,
      inviteLink,
    });
  } catch {
    /* best effort */
  }
  await db
    .from("community_submissions")
    .update({ invite_sent_at: new Date().toISOString() })
    .eq("business_id", businessId)
    .eq("user_id", userId);
  return { ok: true, invite_link: inviteLink };
}

/**
 * When a claim is approved, the contributor no longer receives a credit bonus
 * (removed per request). Recurring referral rewards still apply when the
 * owner upgrades to Spark/Blaze. Kept as a no-op for backward compatibility.
 */
export async function awardContributorBonusOnClaim(
  _businessId: string,
  _claimerUserId: string,
): Promise<void> {
  // No-op: Rs 100 credit removed. Referral rewards handled by payment callback.
}

export { isSuperadmin };
