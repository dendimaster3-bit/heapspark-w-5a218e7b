/**
 * Phase 6 businesses-for-sale server functions (thin wrappers).
 * Public reads for listings/detail; authed writes for create/edit/status,
 * enquiries, and save/unsave; authed reads for owner listings, seller
 * enquiries, buyer enquiries, and saved listings.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  fetchPublicSales,
  fetchPublicSaleBySlug,
  fetchSaleFilterOptions,
  fetchOwnerSales,
  fetchOwnerSaleBySlug,
  fetchEnquiriesForListing,
  fetchMyEnquiries,
  fetchSavedSales,
  isSaleSaved,
} from "./sale.reads";
import {
  createSaleListing,
  updateSaleListing,
  setSaleListingStatus,
  createSaleEnquiry,
  updateEnquiryStatus,
  saveSaleListing,
  unsaveSaleListing,
  type CreateSaleResult,
} from "./sale.writes";
import type {
  PublicSaleListing,
  SaleListingRow,
  SaleEnquiryWithBuyer,
  SaleEnquiryWithListing,
  SaleFilterOptions,
} from "./sale.types";

export type {
  PublicSaleListing,
  SaleListingRow,
  SaleEnquiryWithBuyer,
  SaleEnquiryWithListing,
  SaleFilterOptions,
  CreateSaleResult,
};

// ── Public reads ────────────────────────────────────────────────

const filtersSchema = z.object({
  industry: z.string().max(100).optional(),
  district_slug: z.string().max(100).optional(),
  price_min: z.number().int().min(0).optional(),
  price_max: z.number().int().min(0).optional(),
});

export const getPublicSales = createServerFn({ method: "GET" })
  .validator((d) => filtersSchema.parse(d))
  .handler(async ({ data }) => fetchPublicSales(data));

const slugWithViewerSchema = z.object({
  slug: z.string().min(1).max(200),
  viewer_id: z.string().uuid().optional(),
});

export const getSaleBySlug = createServerFn({ method: "GET" })
  .validator((d) => slugWithViewerSchema.parse(d))
  .handler(async ({ data }) =>
    fetchPublicSaleBySlug(data.slug, data.viewer_id ?? null),
  );

export const getSaleFilterOptions = createServerFn({ method: "GET" }).handler(
  async () => fetchSaleFilterOptions(),
);

// ── Owner reads (authed) ────────────────────────────────────────

export const getOwnerSales = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchOwnerSales(context.userId));

const ownerSlugSchema = z.object({ slug: z.string().min(1).max(200) });

export const getOwnerSaleBySlug = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => ownerSlugSchema.parse(d))
  .handler(async ({ context, data }) =>
    fetchOwnerSaleBySlug(context.userId, data.slug),
  );

const listingIdSchema = z.object({ listing_id: z.string().uuid() });

export const getEnquiriesForListing = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => listingIdSchema.parse(d))
  .handler(async ({ context, data }) =>
    fetchEnquiriesForListing(context.userId, data.listing_id),
  );

// ── Buyer reads (authed) ────────────────────────────────────────

export const getMyEnquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchMyEnquiries(context.userId));

export const getSavedSales = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchSavedSales(context.userId));

const savedCheckSchema = z.object({ listing_id: z.string().uuid() });

export const checkSaleSaved = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => savedCheckSchema.parse(d))
  .handler(async ({ context, data }) =>
    isSaleSaved(context.userId, data.listing_id),
  );

// ── Owner writes (authed) ───────────────────────────────────────

const createSchema = z.object({
  title: z.string().min(3).max(200),
  industry: z.string().min(1).max(120),
  district_slug: z.string().min(1).max(100),
  locality_slug: z.string().max(100).optional(),
  asking_price_rs: z.number().min(0),
  annual_revenue_rs: z.number().min(0).nullable().optional(),
  annual_profit_rs: z.number().min(0).nullable().optional(),
  reason_for_selling: z.string().max(2000).optional(),
  description: z.string().max(5000).optional(),
  photos: z.array(z.string().url()).max(12).optional(),
  is_confidential: z.boolean().optional(),
  business_id: z.string().uuid().nullable().optional(),
  contact_email: z.string().max(255).nullable().optional(),
  contact_whatsapp: z.string().max(30).nullable().optional(),
});

export const createSaleListingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createSchema.parse(d))
  .handler(async ({ context, data }) =>
    createSaleListing(context.userId, data),
  );

const updateSchema = z.object({
  listing_id: z.string().uuid(),
  title: z.string().min(3).max(200).optional(),
  industry: z.string().min(1).max(120).optional(),
  district_slug: z.string().min(1).max(100).optional(),
  locality_slug: z.string().max(100).nullable().optional(),
  asking_price_rs: z.number().min(0).optional(),
  annual_revenue_rs: z.number().min(0).nullable().optional(),
  annual_profit_rs: z.number().min(0).nullable().optional(),
  reason_for_selling: z.string().max(2000).nullable().optional(),
  description: z.string().max(5000).nullable().optional(),
  photos: z.array(z.string().url()).max(12).optional(),
  is_confidential: z.boolean().optional(),
  business_id: z.string().uuid().nullable().optional(),
  contact_email: z.string().max(255).nullable().optional(),
  contact_whatsapp: z.string().max(30).nullable().optional(),
  status: z
    .enum([
      "draft",
      "pending_payment",
      "pending_review",
      "live",
      "under_offer",
      "sold",
      "withdrawn",
    ])
    .optional(),
});

export const updateSaleListingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => updateSchema.parse(d))
  .handler(async ({ context, data }) =>
    updateSaleListing(context.userId, data),
  );

const statusSchema = z.object({
  listing_id: z.string().uuid(),
  status: z.enum([
    "draft",
    "pending_payment",
    "pending_review",
    "live",
    "under_offer",
    "sold",
    "withdrawn",
  ]),
});

export const setSaleListingStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => statusSchema.parse(d))
  .handler(async ({ context, data }) =>
    setSaleListingStatus(context.userId, data.listing_id, data.status),
  );

// ── Enquiries (authed) ──────────────────────────────────────────

const enquirySchema = z.object({
  listing_id: z.string().uuid(),
  message: z.string().min(10).max(3000),
  nda_accepted: z.boolean().optional(),
});

export const createSaleEnquiryFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => enquirySchema.parse(d))
  .handler(async ({ context, data }) =>
    createSaleEnquiry(
      context.userId,
      data.listing_id,
      data.message,
      data.nda_accepted ?? false,
    ),
  );

const enquiryStatusSchema = z.object({
  enquiry_id: z.string().uuid(),
  status: z.enum(["new", "contacted", "approved", "rejected"]),
});

export const updateEnquiryStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => enquiryStatusSchema.parse(d))
  .handler(async ({ context, data }) =>
    updateEnquiryStatus(context.userId, data.enquiry_id, data.status),
  );

// ── Save / unsave (authed) ──────────────────────────────────────

const saveSchema = z.object({ listing_id: z.string().uuid() });

export const saveSaleListingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => saveSchema.parse(d))
  .handler(async ({ context, data }) =>
    saveSaleListing(context.userId, data.listing_id),
  );

export const unsaveSaleListingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => saveSchema.parse(d))
  .handler(async ({ context, data }) =>
    unsaveSaleListing(context.userId, data.listing_id),
  );
