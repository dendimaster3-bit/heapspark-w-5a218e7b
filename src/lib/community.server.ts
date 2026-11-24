/**
 * Phase 15 community server helpers — add-a-business, duplicate check, claims, removals.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getOrCreateReferralCode, createAttribution, isSuperadmin } from "./referral-core.server";
import { addCredit } from "./credit.server";
import { notify, notifySuperadmins } from "./notifications.server";

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface CommunitySettings {
  community_add_on: boolean;
  community_daily_limit: number;
  community_trusted_after: number;
  community_duplicate_rule: string;
  contributor_claim_bonus_rs: number;
}

export async function getCommunitySettings(): Promise<CommunitySettings> {
  const db = await adminClient();
  const { data } = await db
    .from("settings")
    .select("community_add_on, community_daily_limit, community_trusted_after, community_duplicate_rule, contributor_claim_bonus_rs")
    .eq("id", 1)
    .maybeSingle();
  const s = (data ?? {}) as Record<string, unknown>;
  return {
    community_add_on: s.community_add_on !== false,
    community_daily_limit: Number(s.community_daily_limit ?? 20),
    community_trusted_after: Number(s.community_trusted_after ?? 5),
    community_duplicate_rule: (s.community_duplicate_rule as string) ?? "name_global",
    contributor_claim_bonus_rs: Number(s.contributor_claim_bonus_rs ?? 100),
  };
}

/** Normalize a business name into a dedup key. */
export function makeNameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+(ltd|co|limited|ltee)\.?/gi, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/** Normalize a phone number into +230XXXXXXXX format. */
export function makePhoneKey(phone: string): string {
  let p = phone.replace(/[^0-9+]/g, "");
  if (p.startsWith("+")) return p;
  if (p.startsWith("230")) return `+${p}`;
  if (p.length === 7 || p.length === 8) return `+230${p}`;
  return `+${p}`;
}

export interface DuplicateMatch {
  id: string;
  name: string;
  slug: string;
  district_slug: string | null;
}

/** Live duplicate check while typing. Returns matches. */
export async function checkDuplicates(
  name: string,
  phone?: string,
  districtSlug?: string,
): Promise<{ matches: DuplicateMatch[]; phoneTaken: boolean }> {
  const supabase = makePublishableClient();
  const settings = await getCommunitySettings();
  const nameKey = makeNameKey(name);
  const matches: DuplicateMatch[] = [];

  if (nameKey) {
    let q = supabase
      .from("businesses")
      .select("id, name, slug, district_slug, name_key, phone_key, status")
      .not("status", "eq", "deleted");
    if (settings.community_duplicate_rule === "name_district" && districtSlug) {
      q = q.eq("district_slug", districtSlug);
    }
    const { data } = await q;
    if (data) {
      for (const b of data as { id: string; name: string; slug: string; district_slug: string | null; name_key?: string | null }[]) {
        const bKey = b.name_key ?? makeNameKey(b.name);
        if (bKey === nameKey) {
          matches.push({ id: b.id, name: b.name, slug: b.slug, district_slug: b.district_slug });
        }
      }
    }
  }

  let phoneTaken = false;
  if (phone) {
    const phoneKey = makePhoneKey(phone);
    const { data } = await supabase
      .from("businesses")
      .select("id, phone_key")
      .not("status", "eq", "deleted");
    if (data) {
      for (const b of data as { phone_key?: string | null }[]) {
        if (b.phone_key && b.phone_key === phoneKey) {
          phoneTaken = true;
          break;
        }
      }
    }
  }

  return { matches: matches.slice(0, 5), phoneTaken };
}

export interface SubmitBusinessInput {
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
}

export interface SubmitBusinessResult {
  ok: boolean;
  error?: string;
  business_id?: string;
  trusted?: boolean;
}

/** Check daily submission limit for a user. */
async function checkDailyLimit(userId: string): Promise<boolean> {
  const db = await adminClient();
  const settings = await getCommunitySettings();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await db
    .from("community_submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);
  return (count ?? 0) < settings.community_daily_limit;
}

/** Check if user is trusted (enough approved, no recent rejections). */
async function isTrustedUser(userId: string): Promise<boolean> {
  const db = await adminClient();
  const settings = await getCommunitySettings();
  const { count: approved } = await db
    .from("community_submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "approved");
  if ((approved ?? 0) < settings.community_trusted_after) return false;
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { count: rejected } = await db
    .from("community_submissions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "rejected")
    .gte("created_at", since);
  return (rejected ?? 0) === 0;
}

/** Submit a community business. */
export async function submitCommunityBusiness(
  userId: string,
  input: SubmitBusinessInput,
): Promise<SubmitBusinessResult> {
  const db = await adminClient();
  const settings = await getCommunitySettings();
  if (!settings.community_add_on) return { ok: false, error: "Community submissions are off." };

  // Blocked keys check
  const nameKey = makeNameKey(input.name);
  const phoneKey = input.phone ? makePhoneKey(input.phone) : input.whatsapp ? makePhoneKey(input.whatsapp) : null;
  if (nameKey) {
    const { data: blocked } = await db.from("blocked_business_keys").select("name_key").eq("name_key", nameKey).maybeSingle();
    if (blocked) return { ok: false, error: "This business name has been removed and blocked." };
  }
  if (phoneKey) {
    const { data: blocked } = await db.from("blocked_business_keys").select("phone_key").eq("phone_key", phoneKey).maybeSingle();
    if (blocked) return { ok: false, error: "This phone number has been removed and blocked." };
  }

  // Duplicate check
  const { matches, phoneTaken } = await checkDuplicates(input.name, input.phone ?? input.whatsapp, input.district_slug);
  if (matches.length > 0) return { ok: false, error: "This business is already on Heapspark." };
  if (phoneTaken) return { ok: false, error: "This phone number is already used by another business." };

  // Daily limit
  const withinLimit = await checkDailyLimit(userId);
  if (!withinLimit) return { ok: false, error: "Daily submission limit reached. Try again tomorrow." };

  // Trusted?
  const trusted = await isTrustedUser(userId);

  // Get user profile for referral code
  const { data: profile } = await db.from("profiles").select("full_name, email, phone").eq("id", userId).maybeSingle();
  const p = (profile ?? {}) as { full_name?: string | null; email?: string | null; phone?: string | null };

  // Generate slug
  const slugBase = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const slug = `${slugBase}-${Math.random().toString(36).slice(2, 6)}`;

  // Create the business (unclaimed, free, community)
  const status = trusted ? "active" : "pending";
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
      status,
      plan: "free",
      added_via: "community",
      added_by_user_id: userId,
      name_key: nameKey,
      phone_key: phoneKey,
    } as Record<string, unknown>)
    .select("id")
    .single();
  if (bizErr || !biz) return { ok: false, error: bizErr?.message ?? "Failed to create business." };
  const businessId = (biz as { id: string }).id;

  // Create community_submissions row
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
    status: trusted ? "approved" : "pending",
    is_trusted: trusted,
  } as Record<string, unknown>);

  // Create referral code for the contributor if they don't have one
  try {
    await getOrCreateReferralCode(userId, p.full_name ?? "Contributor", p.email, p.phone);
    // Create attribution: the contributor's code → this business (no owner yet, so businessOwnerId = userId placeholder)
    // We use a special attribution that doesn't check self-referral since there's no owner yet
    const { data: codeRow } = await db.from("referral_codes").select("code").eq("user_id", userId).maybeSingle();
    if (codeRow) {
      const code = (codeRow as { code: string }).code;
      // Insert referral row directly (business has no owner yet)
      await db.from("referrals").insert({
        referrer_user_id: userId,
        referred_business_id: businessId,
        referral_code: code,
        status: "signed_up",
        plan: "free",
      } as Record<string, unknown>);
      await db.from("businesses").update({ referred_by_code: code } as Record<string, unknown>).eq("id", businessId);
    }
  } catch (e) {
    console.error("[community] referral setup error", e);
  }

  // Notify superadmin
  await notifySuperadmins({
    event: "community_submission",
    title: "New community submission",
    body: `${input.name} was added by the community${trusted ? " (trusted — live)" : " — pending review"}.`,
    link: "/dashboard/businesses?tab=community",
  });

  return { ok: true, business_id: businessId, trusted };
}

export interface ClaimInput {
  business_id: string;
  brn: string;
  doc_url: string;
  phone_to_call: string;
}

export async function submitClaim(userId: string, input: ClaimInput): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  // Check no pending claim exists
  const { data: existing } = await db
    .from("business_claims")
    .select("id")
    .eq("business_id", input.business_id)
    .eq("status", "pending")
    .maybeSingle();
  if (existing) return { ok: false, error: "A claim is already pending for this business." };

  const { error } = await db.from("business_claims").insert({
    business_id: input.business_id,
    user_id: userId,
    brn: input.brn,
    doc_url: input.doc_url,
    phone_to_call: input.phone_to_call,
    status: "pending",
  } as Record<string, unknown>);
  if (error) return { ok: false, error: error.message };

  // Update business claim_status
  await db.from("businesses").update({ claim_status: "claim_pending" } as Record<string, unknown>).eq("id", input.business_id);

  // Notify owner
  await notify({
    userId,
    event: "claim_received",
    title: "Claim received",
    body: "We'll call you to confirm, usually within 2 working days.",
    link: "/dashboard/business-profile",
  });
  // Notify superadmin
  await notifySuperadmins({
    event: "business_claim",
    title: "New business claim",
    body: "A claim is pending review with BRN and document.",
    link: "/dashboard/businesses?tab=claims",
  });

  return { ok: true };
}

export interface RemovalInput {
  business_id: string;
  name: string;
  phone_or_email: string;
  reason: string;
}

export async function submitRemoval(userId: string | null, input: RemovalInput): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  const { error } = await db.from("removal_requests").insert({
    business_id: input.business_id,
    user_id: userId,
    name: input.name,
    phone_or_email: input.phone_or_email,
    reason: input.reason,
    status: "pending",
  } as Record<string, unknown>);
  if (error) return { ok: false, error: error.message };

  // Hide listing immediately
  await db.from("businesses").update({ removal_hidden: true } as Record<string, unknown>).eq("id", input.business_id);

  await notifySuperadmins({
    event: "removal_request",
    title: "Removal request",
    body: "A business removal request was submitted.",
    link: "/dashboard/businesses?tab=removals",
  });
  return { ok: true };
}

// ── Admin actions ──

export async function approveCommunitySubmission(adminId: string, submissionId: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };

  const { data: sub } = await db.from("community_submissions").select("business_id, user_id, business_name").eq("id", submissionId).maybeSingle();
  if (!sub) return { ok: false, error: "Submission not found." };
  const s = sub as { business_id: string; user_id: string; business_name: string };

  await db.from("businesses").update({ status: "active" } as Record<string, unknown>).eq("id", s.business_id);
  await db.from("community_submissions").update({ status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: adminId } as Record<string, unknown>).eq("id", submissionId);

  await notify({
    userId: s.user_id,
    event: "submission_approved",
    title: "Submission approved",
    body: `${s.business_name} is now live on Heapspark.`,
    link: `/business/${s.business_id}`,
  });
  return { ok: true };
}

export async function rejectCommunitySubmission(adminId: string, submissionId: string, reason: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };

  const { data: sub } = await db.from("community_submissions").select("business_id, user_id, business_name").eq("id", submissionId).maybeSingle();
  if (!sub) return { ok: false, error: "Submission not found." };
  const s = sub as { business_id: string; user_id: string; business_name: string };

  await db.from("businesses").update({ status: "rejected" } as Record<string, unknown>).eq("id", s.business_id);
  await db.from("community_submissions").update({ status: "rejected", reject_reason: reason, reviewed_at: new Date().toISOString(), reviewed_by: adminId } as Record<string, unknown>).eq("id", submissionId);

  await notify({
    userId: s.user_id,
    event: "submission_rejected",
    title: "Submission rejected",
    body: `${s.business_name}: ${reason}`,
  });
  return { ok: true };
}

export async function approveClaim(adminId: string, claimId: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };

  const { data: claim } = await db.from("business_claims").select("id, business_id, user_id").eq("id", claimId).maybeSingle();
  if (!claim) return { ok: false, error: "Claim not found." };
  const c = claim as { id: string; business_id: string; user_id: string };

  // Check called_owner
  const { data: full } = await db.from("business_claims").select("called_owner").eq("id", claimId).maybeSingle();
  if (!(full as { called_owner?: boolean })?.called_owner) return { ok: false, error: "Call the owner first." };

  // Make user the owner
  await db.from("businesses").update({ owner_id: c.user_id, is_claimed: true, claim_status: "claimed" } as Record<string, unknown>).eq("id", c.business_id);
  await db.from("business_claims").update({ status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: adminId } as Record<string, unknown>).eq("id", claimId);

  // Contributor claim bonus: pay the person who added it (if different from claimer)
  const { data: biz } = await db.from("businesses").select("added_by_user_id, name_key, phone_key, name").eq("id", c.business_id).maybeSingle();
  const b = biz as { added_by_user_id?: string | null; name_key?: string | null; phone_key?: string | null; name: string } | null;
  const settings = await getCommunitySettings();
  if (b?.added_by_user_id && b.added_by_user_id !== c.user_id) {
    // Check email/phone/bank match between contributor and claimer
    const { data: contributorProfile } = await db.from("profiles").select("email, phone").eq("id", b.added_by_user_id).maybeSingle();
    const { data: claimerProfile } = await db.from("profiles").select("email, phone").eq("id", c.user_id).maybeSingle();
    const cp = (contributorProfile ?? {}) as { email?: string | null; phone?: string | null };
    const clp = (claimerProfile ?? {}) as { email?: string | null; phone?: string | null };
    const emailMatch = cp.email && clp.email && cp.email.toLowerCase() === clp.email.toLowerCase();
    const phoneMatch = cp.phone && clp.phone && cp.phone === clp.phone;
    if (!emailMatch && !phoneMatch) {
      // Check bank match
      const { data: cb } = await db.from("payout_accounts").select("account_number").eq("user_id", b.added_by_user_id).maybeSingle();
      const { data: lb } = await db.from("payout_accounts").select("account_number").eq("user_id", c.user_id).maybeSingle();
      const bankMatch = (cb as { account_number?: string } | null)?.account_number && (lb as { account_number?: string } | null)?.account_number && (cb as { account_number: string }).account_number === (lb as { account_number: string }).account_number;
      if (!bankMatch) {
        // Pay bonus as credit (once per business — check if already paid)
        const { data: existingBonus } = await db.from("account_credits").select("id").eq("user_id", b.added_by_user_id).eq("source", "contributor_bonus").eq("note", c.business_id).maybeSingle();
        if (!existingBonus) {
          await addCredit(b.added_by_user_id, settings.contributor_claim_bonus_rs, "contributor_bonus", c.business_id);
          await notify({
            userId: b.added_by_user_id,
            event: "contributor_bonus",
            title: "Rs 100 credit added",
            body: `Your added business was claimed. Rs ${settings.contributor_claim_bonus_rs} credit added.`,
            link: "/dashboard/referrals",
          });
        }
      }
    }
  }

  await notify({
    userId: c.user_id,
    event: "claim_approved",
    title: "Claim approved",
    body: "You are now the owner of this business. You can edit everything and upgrade.",
    link: "/dashboard/business-profile",
  });
  return { ok: true };
}

export async function rejectClaim(adminId: string, claimId: string, reason: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };

  const { data: claim } = await db.from("business_claims").select("business_id, user_id").eq("id", claimId).maybeSingle();
  if (!claim) return { ok: false, error: "Claim not found." };
  const c = claim as { business_id: string; user_id: string };

  await db.from("business_claims").update({ status: "rejected", reject_reason: reason, reviewed_at: new Date().toISOString(), reviewed_by: adminId } as Record<string, unknown>).eq("id", claimId);
  await db.from("businesses").update({ claim_status: "unclaimed" } as Record<string, unknown>).eq("id", c.business_id);

  await notify({
    userId: c.user_id,
    event: "claim_rejected",
    title: "Claim rejected",
    body: reason,
  });
  return { ok: true };
}

export async function markClaimCalled(adminId: string, claimId: string, notes: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };
  await db.from("business_claims").update({ called_owner: true, called_at: new Date().toISOString(), called_notes: notes } as Record<string, unknown>).eq("id", claimId);
  return { ok: true };
}

export async function approveRemoval(adminId: string, removalId: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };

  const { data: req } = await db.from("removal_requests").select("business_id").eq("id", removalId).maybeSingle();
  if (!req) return { ok: false, error: "Request not found." };
  const r = req as { business_id: string };

  const { data: biz } = await db.from("businesses").select("name_key, phone_key").eq("id", r.business_id).maybeSingle();
  const b = biz as { name_key?: string | null; phone_key?: string | null } | null;

  // Block keys
  if (b?.name_key) await db.from("blocked_business_keys").insert({ name_key: b.name_key, reason: "removal_approved" } as Record<string, unknown>);
  if (b?.phone_key) await db.from("blocked_business_keys").insert({ phone_key: b.phone_key, reason: "removal_approved" } as Record<string, unknown>);

  // Delete referral row + business
  await db.from("referrals").delete().eq("referred_business_id", r.business_id);
  await db.from("businesses").update({ status: "deleted" } as Record<string, unknown>).eq("id", r.business_id);
  await db.from("removal_requests").update({ status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: adminId } as Record<string, unknown>).eq("id", removalId);
  return { ok: true };
}

export async function rejectRemoval(adminId: string, removalId: string): Promise<{ ok: boolean; error?: string }> {
  const db = await adminClient();
  if (!(await isSuperadmin(adminId))) return { ok: false, error: "Not authorized." };

  const { data: req } = await db.from("removal_requests").select("business_id").eq("id", removalId).maybeSingle();
  if (!req) return { ok: false, error: "Request not found." };
  const r = req as { business_id: string };

  await db.from("businesses").update({ removal_hidden: false } as Record<string, unknown>).eq("id", r.business_id);
  await db.from("removal_requests").update({ status: "rejected", reviewed_at: new Date().toISOString(), reviewed_by: adminId } as Record<string, unknown>).eq("id", removalId);
  return { ok: true };
}

// ── Contributor dashboard data ──

export interface ContributorBusiness {
  business_id: string;
  name: string;
  slug: string;
  status: string;
  claim_status: string;
  plan: string;
  created_at: string;
  total_earned: number;
}

export async function getContributorBusinesses(userId: string): Promise<ContributorBusiness[]> {
  const db = await adminClient();
  const { data: subs } = await db
    .from("community_submissions")
    .select("business_id, business_name, status, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (!subs) return [];

  const results: ContributorBusiness[] = [];
  for (const s of subs as { business_id: string; business_name: string; status: string; created_at: string }[]) {
    const { data: biz } = await db.from("businesses").select("slug, status, claim_status, plan").eq("id", s.business_id).maybeSingle();
    const b = (biz ?? {}) as { slug?: string; status?: string; claim_status?: string; plan?: string };
    const { data: earnings } = await db.from("referral_earnings").select("amount_rs").eq("business_id", s.business_id);
    const total = (earnings ?? []).reduce((acc: number, e: { amount_rs?: number }) => acc + Number(e.amount_rs ?? 0), 0);
    results.push({
      business_id: s.business_id,
      name: s.business_name,
      slug: b.slug ?? "",
      status: b.status ?? s.status,
      claim_status: b.claim_status ?? "unclaimed",
      plan: b.plan ?? "free",
      created_at: s.created_at,
      total_earned: total,
    });
  }
  return results;
}

export interface LeaderboardEntry {
  user_id: string;
  full_name: string;
  count: number;
}

export async function getTopContributors(): Promise<LeaderboardEntry[]> {
  const db = await adminClient();
  const { data } = await db
    .from("community_submissions")
    .select("user_id, profiles!inner(full_name)")
    .eq("status", "approved");
  if (!data) return [];
  const counts = new Map<string, { name: string; count: number }>();
  for (const row of data as { user_id: string; profiles: { full_name?: string | null } }[]) {
    const existing = counts.get(row.user_id);
    if (existing) existing.count++;
    else counts.set(row.user_id, { name: row.profiles?.full_name ?? "Contributor", count: 1 });
  }
  return Array.from(counts.entries())
    .map(([user_id, v]) => ({ user_id, full_name: v.name, count: v.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

// ── Admin list helpers ──

export async function getAdminCommunitySubmissions() {
  const db = await adminClient();
  const { data } = await db
    .from("community_submissions")
    .select("id, business_id, user_id, business_name, category_slug, district_slug, phone, whatsapp, status, reject_reason, is_trusted, created_at, reviewed_at")
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as unknown as Array<Record<string, unknown>>;
}

export async function getAdminClaims() {
  const db = await adminClient();
  const { data } = await db
    .from("business_claims")
    .select("id, business_id, user_id, brn, doc_url, phone_to_call, status, called_owner, called_at, called_notes, reject_reason, created_at, reviewed_at, businesses(name, slug, phone, added_by_user_id)")
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as unknown as Array<Record<string, unknown>>;
}

export async function getAdminRemovals() {
  const db = await adminClient();
  const { data } = await db
    .from("removal_requests")
    .select("id, business_id, user_id, name, phone_or_email, reason, status, created_at, reviewed_at, businesses(name, slug)")
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as unknown as Array<Record<string, unknown>>;
}
