export type PartnerSlotStatus = "available" | "under_review" | "taken";

export interface PartnerSlotItem {
  id: string;
  category_slug: string;
  subcategory_slug: string;
  subcategory_name: string;
  status: PartnerSlotStatus;
  business_id?: string | null;
  partner_business_name?: string | null;
  partner_name?: string | null;
  partner_email?: string | null;
  partner_phone?: string | null;
  since?: string | null;
  renews_at?: string | null;
  waitlist_count: number;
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

export interface PartnerAdminApplication {
  id: string;
  slot_id: string | null;
  category_slug: string;
  subcategory_slug: string;
  subcategory_name: string;
  kind: "claim" | "waitlist" | "new_subcategory";
  applicant_name: string;
  business_name: string;
  applicant_phone: string;
  applicant_email: string;
  business_id: string | null;
  website_social: string | null;
  goals: string | null;
  status: "pending" | "approved" | "waitlisted" | "rejected";
  rejection_reason?: string | null;
  created_at: string;
  is_listed: boolean;
}

export interface PartnerAdminDeliverable {
  id: string;
  slot_id: string;
  business_id: string | null;
  partner_name: string;
  subcategory_name: string;
  paid_status: string; // e.g. "Nov paid", "Overdue 4 days"
  website_status: string; // "Live", "In build · day 9"
  community_status: string; // "Live · 214 members", "Setting up"
  ad_spent_label: string; // "Rs 1,800 of 2,500", "Paused"
  posts_label: string; // "3 of 4", "1 of 4"
  report_status: string; // "Due 1 Dec", "Sent"
}

export interface PartnerAdminBarterDeal {
  id: string;
  applicant_name: string;
  business_name: string;
  phone: string;
  email: string;
  offer_desc: string;
  estimated_value_rs: number;
  frequency: string;
  requested_perks: string;
  agreed_value_rs: number | null;
  status: "new" | "approved" | "declined" | "completed";
  created_at: string;
  deliveries?: Array<{
    id: string;
    period_label: string;
    confirmed_at: string;
    credit_rs: number;
  }>;
  total_credit_rs: number;
}

export interface PartnerAdminData {
  stats: {
    total_slots: number;
    categories_count: number;
    taken_slots: number;
    taken_revenue_rs: number;
    applications_waiting: number;
    barter_deals_active: number;
    barter_credit_given_rs: number;
  };
  applications: PartnerAdminApplication[];
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  slots: PartnerSlotItem[];
  deliverables: PartnerAdminDeliverable[];
  new_barter_proposals: PartnerAdminBarterDeal[];
  active_barter_deals: PartnerAdminBarterDeal[];
}
