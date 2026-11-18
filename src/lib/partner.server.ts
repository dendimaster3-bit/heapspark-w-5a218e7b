import { createClient } from "@supabase/supabase-js";
import type {
  PartnerProgramOverview,
  PartnerCategoryWithSlots,
  PartnerSlotItem,
  PartnerApplicationInput,
  BarterDealInput,
} from "./partner.types";

// Loose client: the partner tables are not yet in the generated types.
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
    admin.from("barter_deals").select("id").eq("status", "active"),
    admin
      .from("settings")
      .select("partner_price_rs, partner_ad_budget_rs")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  const slots = ((slotsRes.data || []) as PartnerSlotItem[]).slice();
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
