export type PartnerSlotStatus = "available" | "under_review" | "taken";

export interface PartnerSlotItem {
  id: string;
  category_slug: string;
  subcategory_slug: string;
  subcategory_name: string;
  status: PartnerSlotStatus;
  partner_business_name?: string | null;
}

export interface PartnerCategoryWithSlots {
  category_id: string;
  category_name: string;
  category_slug: string;
  available_count: number;
  total_slots: number;
  slots: PartnerSlotItem[];
}

export interface PartnerProgramOverview {
  total_slots: number;
  taken_slots: number;
  available_slots: number;
  partner_price_rs: number;
  partner_ad_budget_rs: number;
  barter_partners_count: number;
  categories: PartnerCategoryWithSlots[];
}

export interface PartnerApplicationInput {
  slot_id?: string | null;
  category_slug: string;
  subcategory_slug: string;
  subcategory_name: string;
  kind: "claim" | "waitlist" | "new_subcategory";
  applicant_name: string;
  business_name: string;
  applicant_phone: string;
  applicant_email: string;
  website_social?: string | null;
  goals?: string | null;
  agreed_terms: boolean;
}

export interface BarterDealInput {
  applicant_name: string;
  business_name: string;
  phone: string;
  email: string;
  offer_desc: string;
  estimated_value_rs: number;
  frequency: "monthly" | "one_time" | "quarterly";
  requested_perks: string;
}
