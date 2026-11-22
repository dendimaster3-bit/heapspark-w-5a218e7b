/**
 * Phase 6 businesses-for-sale — DTO types (client-safe).
 */
export type SaleStatus =
  | "draft"
  | "pending_payment"
  | "pending_review"
  | "live"
  | "under_offer"
  | "sold"
  | "withdrawn";

export interface SaleListingRow {
  id: string;
  seller_id: string;
  business_id: string | null;
  slug: string;
  title: string;
  industry: string;
  district_slug: string;
  locality_slug: string | null;
  asking_price_rs: number;
  annual_revenue_rs: number | null;
  annual_profit_rs: number | null;
  reason_for_selling: string | null;
  description: string | null;
  photos: string[];
  is_confidential: boolean;
  contact_email: string | null;
  contact_whatsapp: string | null;
  status: SaleStatus;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
}

/** Public-facing listing with confidential fields masked when not approved. */
export interface PublicSaleListing extends Omit<SaleListingRow, "description"> {
  /** True when the viewer is allowed to see the real title/location/description. */
  revealed: boolean;
  /** Masked title for confidential un-revealed listings. */
  display_title: string;
  /** Masked district for confidential un-revealed listings. */
  display_district: string;
  /** Description hidden for confidential un-revealed listings. */
  description: string | null;
}

export interface SaleEnquiryRow {
  id: string;
  listing_id: string;
  buyer_id: string;
  message: string;
  nda_accepted: boolean;
  status: string;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaleEnquiryWithListing extends SaleEnquiryRow {
  listing_title: string;
  listing_slug: string;
  listing_industry: string;
  listing_district: string;
  listing_asking_price: number;
  listing_is_confidential: boolean;
}

export interface SaleEnquiryWithBuyer extends SaleEnquiryRow {
  buyer_name: string | null;
  buyer_email: string | null;
}

export interface SaleFilters {
  industry?: string;
  district_slug?: string;
  price_min?: number;
  price_max?: number;
}

export interface SaleFilterOptions {
  industries: string[];
  districts: { slug: string; name: string }[];
}

export interface CreateSaleListingInput {
  title: string;
  industry: string;
  district_slug: string;
  locality_slug?: string;
  asking_price_rs: number;
  annual_revenue_rs?: number | null;
  annual_profit_rs?: number | null;
  reason_for_selling?: string;
  description?: string;
  photos?: string[];
  is_confidential?: boolean;
  business_id?: string | null;
  contact_email?: string | null;
  contact_whatsapp?: string | null;
}

export interface UpdateSaleListingInput {
  listing_id: string;
  title?: string;
  industry?: string;
  district_slug?: string;
  locality_slug?: string | null;
  asking_price_rs?: number;
  annual_revenue_rs?: number | null;
  annual_profit_rs?: number | null;
  reason_for_selling?: string | null;
  description?: string | null;
  photos?: string[];
  is_confidential?: boolean;
  business_id?: string | null;
  contact_email?: string | null;
  contact_whatsapp?: string | null;
  status?: SaleStatus;
}
