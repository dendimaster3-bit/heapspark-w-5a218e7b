/**
 * Public directory read functions (no auth needed — public RLS policies).
 * Thin wrappers around the server-only helpers in directory.server.ts.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  fetchActiveBusinesses,
  fetchActiveBusinessCount,
  fetchBusinessBySlug,
  fetchCategories,
  fetchFeaturedBusinesses,
  fetchFoundingCount,
  fetchPublishedReviewCount,
  fetchSettings,
  type BusinessRow,
  type CategoryRow,
  type SettingsRow,
} from "./directory.server";

export type { BusinessRow, CategoryRow, SettingsRow };

/** All categories (public). */
export const getCategories = createServerFn({ method: "GET" }).handler(
  async () => fetchCategories(),
);

/** All active businesses (public). */
export const getActiveBusinesses = createServerFn({ method: "GET" }).handler(
  async () => fetchActiveBusinesses(),
);

const slugSchema = z.object({
  slug: z.string().min(1).max(200),
  preview: z.boolean().optional(),
});

/** A single business by slug (public active, or preview for pending). */
export const getBusinessBySlug = createServerFn({ method: "GET" })
  .validator((d) => slugSchema.parse(d))
  .handler(async ({ data }) => fetchBusinessBySlug(data.slug, !!data.preview));

/** Featured active businesses (public). */
export const getFeaturedBusinesses = createServerFn({ method: "GET" }).handler(
  async () => fetchFeaturedBusinesses(),
);

/** Founding count (public — for the counter). */
export const getFoundingCount = createServerFn({ method: "GET" }).handler(
  async () => fetchFoundingCount(),
);

/** Settings (public — prices are public). */
export const getSettings = createServerFn({ method: "GET" }).handler(async () =>
  fetchSettings(),
);

/** Count of active businesses (public — for homepage live stats). */
export const getActiveBusinessCount = createServerFn({ method: "GET" }).handler(
  async () => fetchActiveBusinessCount(),
);

/** Count of published reviews (public — for homepage live stats). */
export const getPublishedReviewCount = createServerFn({
  method: "GET",
}).handler(async () => fetchPublishedReviewCount());

/** Businesses owned by the signed-in user (any status — authed). */
export const getMyBusinesses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("businesses")
      .select(
        "id, slug, name, logo, cover, category_slug, description, district_slug, locality_slug, address, phone, whatsapp, email, website, google_maps_url, google_review_link, services, products, social, hours, promo_offer, is_featured, is_founding_member, founding_partner_category, status, rating, review_count, stand_code, created_at, updated_at",
      )
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[directory] getMyBusinesses", error.message);
      return [];
    }
    return (data ?? []) as unknown as (BusinessRow & {
      created_at: string;
      updated_at: string;
    })[];
  });
