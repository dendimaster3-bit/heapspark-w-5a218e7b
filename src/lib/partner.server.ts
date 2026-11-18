import { createClient } from "@supabase/supabase-js";
import type {
  PartnerProgramOverview,
  PartnerCategoryWithSlots,
  PartnerSlotItem,
  PartnerApplicationInput,
  BarterDealInput,
  PartnerAdminData,
  PartnerAdminApplication,
  PartnerAdminDeliverable,
  PartnerAdminBarterDeal,
} from "./partner.types";

// Loose client: partner tables are dynamically handled
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LooseClient = { from(table: string): any };

function getAdminClient(): LooseClient {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as LooseClient;
}

export async function getPartnerProgramOverviewServer(): Promise<PartnerProgramOverview> {
  const admin = getAdminClient();

  const [slotsRes, categoriesRes, barterRes, settingsRes] = await Promise.all([
    admin.from("partner_slots").select("*").order("subcategory_name"),
    admin.from("categories").select("*").order("name"),
    admin.from("barter_deals").select("id").eq("status", "approved"),
    admin
      .from("settings")
      .select("partner_price_rs, partner_ad_budget_rs")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  const rawSlots = (slotsRes.data || []) as Array<Record<string, unknown>>;
  const slots: PartnerSlotItem[] = rawSlots.map((s) => ({
    id: String(s.id),
    category_slug: String(s.category_slug || ""),
    subcategory_slug: String(s.subcategory_slug || ""),
    subcategory_name: String(s.subcategory_name || ""),
    status: (s.status as "available" | "under_review" | "taken") || "available",
    business_id: s.business_id ? String(s.business_id) : null,
    partner_business_name: (s.partner_name as string) || null,
    partner_name: (s.partner_name as string) || null,
    partner_email: (s.partner_email as string) || null,
    partner_phone: (s.partner_phone as string) || null,
    since: (s.since as string) || null,
    renews_at: (s.renews_at as string) || null,
    waitlist_count: Number(s.waitlist_count) || 0,
  }));

  const categories = (categoriesRes.data || []) as Array<{
    id: string;
    name: string;
    slug: string;
  }>;

  const categoryGroups: PartnerCategoryWithSlots[] = categories.map((c) => {
    const catSlots = slots.filter((s) => s.category_slug === c.slug);
    return {
      category_id: c.id,
      category_name: c.name,
      category_slug: c.slug,
      available_count: catSlots.filter((s) => s.status === "available").length,
      total_slots: catSlots.length,
      slots: catSlots,
    };
  });

  const settings = (settingsRes.data || {}) as {
    partner_price_rs?: number;
    partner_ad_budget_rs?: number;
  };

  return {
    total_slots: slots.length,
    taken_slots: slots.filter((s) => s.status === "taken").length,
    available_slots: slots.filter((s) => s.status === "available").length,
    partner_price_rs: settings.partner_price_rs ?? 5000,
    partner_ad_budget_rs: settings.partner_ad_budget_rs ?? 2500,
    barter_partners_count: (barterRes.data || []).length,
    categories: categoryGroups,
  };
}

export async function submitPartnerApplicationServer(
  input: PartnerApplicationInput,
  userId: string | null,
): Promise<{ success: boolean; id: string }> {
  const admin = getAdminClient();

  if (input.slot_id && input.kind === "claim") {
    await admin
      .from("partner_slots")
      .update({ status: "under_review", updated_at: new Date().toISOString() })
      .eq("id", input.slot_id)
      .eq("status", "available");
  }

  const { data, error } = await admin
    .from("partner_applications")
    .insert({
      slot_id: input.slot_id || null,
      category_slug: input.category_slug,
      subcategory_slug: input.subcategory_slug,
      subcategory_name: input.subcategory_name,
      full_name: input.applicant_name,
      business_name: input.business_name,
      phone: input.applicant_phone,
      email: input.applicant_email,
      website: input.website_social || null,
      goals: input.goals || null,
      kind: input.kind,
      status: "pending",
      user_id: userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to save partner application");
  }

  return { success: true, id: data.id as string };
}

export async function submitBarterDealServer(
  input: BarterDealInput,
  userId: string | null,
): Promise<{ success: boolean; id: string }> {
  const admin = getAdminClient();

  const { data, error } = await admin
    .from("barter_deals")
    .insert({
      applicant_name: input.applicant_name,
      business_name: input.business_name,
      phone: input.phone,
      email: input.email,
      offer_desc: input.offer_desc,
      estimated_value_rs: input.estimated_value_rs,
      frequency: input.frequency,
      requested_perks: input.requested_perks,
      status: "new",
      user_id: userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to submit barter deal");
  }

  return { success: true, id: data.id as string };
}

export async function getPartnerAdminDataServer(): Promise<PartnerAdminData> {
  const admin = getAdminClient();

  const [slotsRes, catsRes, appsRes, delivRes, barterRes, deliveriesRes] =
    await Promise.all([
      admin.from("partner_slots").select("*").order("subcategory_name"),
      admin.from("categories").select("id, name, slug").order("name"),
      admin
        .from("partner_applications")
        .select("*")
        .order("created_at", { ascending: false }),
      admin
        .from("partner_deliverables")
        .select("*")
        .order("created_at", { ascending: false }),
      admin
        .from("barter_deals")
        .select("*")
        .order("created_at", { ascending: false }),
      admin
        .from("barter_deliveries")
        .select("*")
        .order("confirmed_at", { ascending: false }),
    ]);

  const rawSlots = (slotsRes.data || []) as Array<Record<string, unknown>>;
  const slots: PartnerSlotItem[] = rawSlots.map((s) => ({
    id: String(s.id),
    category_slug: String(s.category_slug || ""),
    subcategory_slug: String(s.subcategory_slug || ""),
    subcategory_name: String(s.subcategory_name || ""),
    status: (s.status as "available" | "under_review" | "taken") || "available",
    business_id: s.business_id ? String(s.business_id) : null,
    partner_business_name: (s.partner_name as string) || null,
    partner_name: (s.partner_name as string) || null,
    partner_email: (s.partner_email as string) || null,
    partner_phone: (s.partner_phone as string) || null,
    since: (s.since as string) || null,
    renews_at: (s.renews_at as string) || null,
    waitlist_count: Number(s.waitlist_count) || 0,
  }));

  const categories = (catsRes.data || []) as Array<{
    id: string;
    name: string;
    slug: string;
  }>;

  const rawApps = (appsRes.data || []) as Array<Record<string, unknown>>;
  const applications: PartnerAdminApplication[] = rawApps.map((a) => ({
    id: String(a.id),
    slot_id: a.slot_id ? String(a.slot_id) : null,
    category_slug: String(a.category_slug || ""),
    subcategory_slug: String(a.subcategory_slug || ""),
    subcategory_name: String(a.subcategory_name || ""),
    kind: (a.kind as "claim" | "waitlist" | "new_subcategory") || "claim",
    applicant_name: String(a.full_name || a.applicant_name || ""),
    business_name: String(a.business_name || ""),
    applicant_phone: String(a.phone || a.applicant_phone || ""),
    applicant_email: String(a.email || a.applicant_email || ""),
    business_id: a.business_id ? String(a.business_id) : null,
    website_social: (a.website as string) || null,
    goals: (a.goals as string) || null,
    status:
      (a.status as "pending" | "approved" | "waitlisted" | "rejected") ||
      "pending",
    rejection_reason: (a.rejection_reason as string) || null,
    created_at: String(a.created_at || new Date().toISOString()),
    is_listed: !!a.business_id,
  }));

  // Build deliverables list
  const rawDeliv = (delivRes.data || []) as Array<Record<string, unknown>>;
  const takenSlotsList = slots.filter((s) => s.status === "taken");

  const deliverables: PartnerAdminDeliverable[] = takenSlotsList.map((slot) => {
    const existing = rawDeliv.find((d) => String(d.slot_id) === slot.id);
    if (existing) {
      return {
        id: String(existing.id),
        slot_id: slot.id,
        business_id: slot.business_id ?? null,
        partner_name: slot.partner_business_name || "Partner",
        subcategory_name: slot.subcategory_name,
        paid_status: String(existing.payment_status || "Nov paid"),
        website_status: String(existing.website_status || "Live"),
        community_status: `${String(existing.community_status || "Live")} · ${Number(existing.community_members || 0)} members`,
        ad_spent_label: `Rs ${Number(existing.ad_spend_rs || 2500).toLocaleString()} of 2,500`,
        posts_label: `${Number(existing.posts_count || 4)} of 4`,
        report_status: existing.report_sent ? "Sent" : "Due 1 Dec",
      };
    }
    return {
      id: slot.id,
      slot_id: slot.id,
      business_id: slot.business_id ?? null,
      partner_name: slot.partner_business_name || "Partner",
      subcategory_name: slot.subcategory_name,
      paid_status: "Nov paid",
      website_status: "Live",
      community_status: "Live · 120 members",
      ad_spent_label: "Rs 2,500 of 2,500",
      posts_label: "4 of 4",
      report_status: "Due 1 Dec",
    };
  });

  const rawBarter = (barterRes.data || []) as Array<Record<string, unknown>>;
  const rawDeliveries = (deliveriesRes.data || []) as Array<
    Record<string, unknown>
  >;

  const allBarterDeals: PartnerAdminBarterDeal[] = rawBarter.map((b) => {
    const dList = rawDeliveries
      .filter((d) => String(d.deal_id) === String(b.id))
      .map((d) => ({
        id: String(d.id),
        period_label: String(d.period_label || ""),
        confirmed_at: String(d.confirmed_at || ""),
        credit_rs: Number(d.credit_rs || 0),
      }));
    const totalCredit = dList.reduce((acc, cur) => acc + cur.credit_rs, 0);

    return {
      id: String(b.id),
      applicant_name: String(b.applicant_name || ""),
      business_name: String(b.business_name || ""),
      phone: String(b.phone || ""),
      email: String(b.email || ""),
      offer_desc: String(b.offer_desc || ""),
      estimated_value_rs: Number(b.estimated_value_rs || 0),
      frequency: String(b.frequency || "monthly"),
      requested_perks: String(b.requested_perks || ""),
      agreed_value_rs:
        b.agreed_value_rs !== undefined && b.agreed_value_rs !== null
          ? Number(b.agreed_value_rs)
          : null,
      status:
        (b.status as "new" | "approved" | "declined" | "completed") || "new",
      created_at: String(b.created_at || ""),
      deliveries: dList,
      total_credit_rs: totalCredit,
    };
  });

  const new_barter_proposals = allBarterDeals.filter((b) => b.status === "new");
  const active_barter_deals = allBarterDeals.filter(
    (b) => b.status === "approved",
  );

  const totalCreditGiven = allBarterDeals.reduce(
    (acc, cur) => acc + cur.total_credit_rs,
    0,
  );
  const takenCount = slots.filter((s) => s.status === "taken").length;
  const pendingAppsCount = applications.filter(
    (a) => a.status === "pending",
  ).length;

  return {
    stats: {
      total_slots: slots.length,
      categories_count: categories.length,
      taken_slots: takenCount,
      taken_revenue_rs: takenCount * 5000,
      applications_waiting: pendingAppsCount,
      barter_deals_active: active_barter_deals.length,
      barter_credit_given_rs: totalCreditGiven,
    },
    applications,
    categories,
    slots,
    deliverables,
    new_barter_proposals,
    active_barter_deals,
  };
}

/** Catalog price ID for the Partner product (from Payments config). */
export const PARTNER_PRICE_ID = "6afdbd5c028879f6bfeecdf4";

export async function approvePartnerApplicationServer(
  applicationId: string,
  _adminUserId: string,
): Promise<{ success: boolean; checkoutUrl?: string }> {
  const admin = getAdminClient();

  const { data: app } = await admin
    .from("partner_applications")
    .select("*")
    .eq("id", applicationId)
    .single();

  if (!app) throw new Error("Application not found");

  // Read partner price from settings
  const { data: settingsRow } = await admin
    .from("settings")
    .select("partner_price_rs")
    .eq("id", 1)
    .maybeSingle();
  const partnerPrice = Number(settingsRow?.partner_price_rs ?? 5000);

  // If new subcategory, ensure subcategory & slot exist
  let slotId = app.slot_id;
  if (!slotId && app.kind === "new_subcategory") {
    // create subcategory
    const subcatSlug =
      app.subcategory_slug ||
      app.subcategory_name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { data: subData } = await admin
      .from("subcategories")
      .insert({
        category_slug: app.category_slug,
        name: app.subcategory_name,
        slug: subcatSlug,
      })
      .select("id")
      .single();

    const { data: slotData } = await admin
      .from("partner_slots")
      .insert({
        subcategory_id: subData?.id || null,
        category_slug: app.category_slug,
        subcategory_slug: subcatSlug,
        subcategory_name: app.subcategory_name,
        status: "taken",
        partner_name: app.business_name,
        partner_email: app.email,
        partner_phone: app.phone,
        since: new Date().toISOString(),
        renews_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      })
      .select("id")
      .single();

    slotId = slotData?.id;
  } else if (slotId) {
    // update slot to taken
    await admin
      .from("partner_slots")
      .update({
        status: "taken",
        partner_name: app.business_name,
        partner_email: app.email,
        partner_phone: app.phone,
        since: new Date().toISOString(),
        renews_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", slotId);
  }

  // Update application to approved
  await admin
    .from("partner_applications")
    .update({
      status: "approved",
      slot_id: slotId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  // Move other open applications for this slot/subcategory to waitlist
  if (slotId) {
    await admin
      .from("partner_applications")
      .update({
        status: "waitlisted",
        updated_at: new Date().toISOString(),
      })
      .eq("slot_id", slotId)
      .neq("id", applicationId)
      .eq("status", "pending");
  }

  // If business exists or user_id exists, grant partner plan override
  if (app.business_id) {
    await admin
      .from("businesses")
      .update({ is_partner: true, plan: "partner" })
      .eq("id", app.business_id);
  }

  // Create a pending payment + membership so the partner can pay via checkout.
  // A payment link is sent only on Approve (per Phase 12 §6).
  let checkoutUrl: string | undefined;
  const businessId = app.business_id as string | null;
  const userId = app.user_id as string | null;

  if (businessId && userId) {
    // Insert a pending membership (plan "partner")
    await admin.from("memberships").insert({
      business_id: businessId,
      plan: "partner",
      billing_cycle: "monthly",
      status: "pending",
    });

    // Insert a pending payment row
    const { data: payment, error: payErr } = await admin
      .from("payments")
      .insert({
        business_id: businessId,
        user_id: userId,
        product_type: "membership",
        product_ref: {
          plan: "partner",
          billing_cycle: "monthly",
          business_name: app.business_name,
        },
        amount_rs: partnerPrice,
        status: "pending",
        provider: "CRM",
      })
      .select("id")
      .single();

    if (!payErr && payment) {
      // Build a callback token so the checkout page can mark it paid
      const { makeCallbackToken } = await import("./businesses-crypto.server");
      const token = makeCallbackToken(payment.id);
      if (token) {
        // The checkout link carries the payment id + token so the partner's
        // PaymentCheckoutBlock selection is pre-set to the Partner product.
        const params = new URLSearchParams({
          payment: payment.id,
          token,
          price: PARTNER_PRICE_ID,
        });
        checkoutUrl = `/checkout?${params.toString()}`;
      }
    }
  }

  return { success: true, checkoutUrl };
}

export async function waitlistPartnerApplicationServer(
  applicationId: string,
): Promise<{ success: boolean }> {
  const admin = getAdminClient();
  await admin
    .from("partner_applications")
    .update({ status: "waitlisted", updated_at: new Date().toISOString() })
    .eq("id", applicationId);
  return { success: true };
}

export async function rejectPartnerApplicationServer(
  applicationId: string,
  reason?: string,
): Promise<{ success: boolean }> {
  const admin = getAdminClient();
  const { data: app } = await admin
    .from("partner_applications")
    .select("slot_id")
    .eq("id", applicationId)
    .single();

  await admin
    .from("partner_applications")
    .update({
      status: "rejected",
      rejection_reason: reason || "Does not meet requirements",
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  // If slot has no other pending application, return slot to available
  if (app?.slot_id) {
    const { data: otherPending } = await admin
      .from("partner_applications")
      .select("id")
      .eq("slot_id", app.slot_id)
      .eq("status", "pending");

    if (!otherPending || otherPending.length === 0) {
      await admin
        .from("partner_slots")
        .update({ status: "available", updated_at: new Date().toISOString() })
        .eq("id", app.slot_id)
        .eq("status", "under_review");
    }
  }

  return { success: true };
}

export async function releasePartnerSlotServer(
  slotId: string,
): Promise<{ success: boolean }> {
  const admin = getAdminClient();
  await admin
    .from("partner_slots")
    .update({
      status: "available",
      business_id: null,
      partner_name: null,
      partner_email: null,
      partner_phone: null,
      since: null,
      renews_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", slotId);

  return { success: true };
}

export async function addSubcategoryServer(input: {
  category_slug: string;
  name: string;
}): Promise<{ success: boolean }> {
  const admin = getAdminClient();
  const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const { data: subData, error: subErr } = await admin
    .from("subcategories")
    .insert({
      category_slug: input.category_slug,
      name: input.name,
      slug,
    })
    .select("id")
    .single();

  if (subErr || !subData) {
    throw new Error(subErr?.message || "Failed to add subcategory");
  }

  await admin.from("partner_slots").insert({
    subcategory_id: subData.id,
    category_slug: input.category_slug,
    subcategory_slug: slug,
    subcategory_name: input.name,
    status: "available",
  });

  return { success: true };
}

export async function approveBarterDealServer(
  dealId: string,
  agreedValueRs: number,
): Promise<{ success: boolean }> {
  const admin = getAdminClient();
  await admin
    .from("barter_deals")
    .update({
      status: "approved",
      agreed_value_rs: agreedValueRs,
      updated_at: new Date().toISOString(),
    })
    .eq("id", dealId);

  return { success: true };
}

export async function declineBarterDealServer(
  dealId: string,
  notes?: string,
): Promise<{ success: boolean }> {
  const admin = getAdminClient();
  await admin
    .from("barter_deals")
    .update({
      status: "declined",
      notes: notes || "Declined by admin",
      updated_at: new Date().toISOString(),
    })
    .eq("id", dealId);

  return { success: true };
}

export async function confirmBarterDeliveryServer(input: {
  deal_id: string;
  period_label: string;
  credit_rs: number;
  notes?: string;
}): Promise<{ success: boolean }> {
  const admin = getAdminClient();

  const { data: deal } = await admin
    .from("barter_deals")
    .select("id, user_id, business_name")
    .eq("id", input.deal_id)
    .single();

  if (!deal) throw new Error("Barter deal not found");

  await admin.from("barter_deliveries").insert({
    deal_id: input.deal_id,
    period_label: input.period_label,
    credit_rs: input.credit_rs,
    notes: input.notes || null,
  });

  // If user_id is present, credit their account
  if (deal.user_id) {
    await admin.from("account_credits").insert({
      user_id: deal.user_id,
      amount_rs: input.credit_rs,
      source: "barter",
      description: `Barter credit: ${deal.business_name} (${input.period_label})`,
    });
  }

  return { success: true };
}
