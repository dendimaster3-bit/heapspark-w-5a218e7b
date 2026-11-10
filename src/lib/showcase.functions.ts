/**
 * Phase 4B Review showcase server functions (thin wrappers).
 * Authed owner CRUD; public read goes through the REST route.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  addShowcaseItem,
  createShowcase,
  deleteShowcase,
  fetchOwnerShowcases,
  fetchShowcaseItems,
  fetchShowcaseLimits,
  fetchShowcaseStats,
  removeShowcaseItem,
  reorderShowcaseItems,
  reviewShowcaseMembership,
  updateShowcase,
  type ShowcaseItemRow,
  type ShowcaseLimits,
  type ShowcaseRow,
} from "./showcase.server";

export type { ShowcaseItemRow, ShowcaseLimits, ShowcaseRow };

const uuid = z.string().uuid();

// ── Owner reads ─────────────────────────────────────────────
export const getOwnerShowcases = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchOwnerShowcases(context.userId));

const bizSchema = z.object({ business_id: uuid });

export const getShowcaseLimits = createServerFn({ method: "GET" })
  .validator((d) => bizSchema.parse(d))
  .handler(async ({ data }) => fetchShowcaseLimits(data.business_id));

const showcaseSchema = z.object({ showcase_id: uuid });

export const getShowcaseItems = createServerFn({ method: "GET" })
  .validator((d) => showcaseSchema.parse(d))
  .handler(async ({ data }) => fetchShowcaseItems(data.showcase_id));

export const getShowcaseStats = createServerFn({ method: "GET" })
  .validator((d) => showcaseSchema.parse(d))
  .handler(async ({ data }) => fetchShowcaseStats(data.showcase_id));

const reviewSchema = z.object({ review_id: uuid });

export const getReviewShowcaseMembership = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => reviewSchema.parse(d))
  .handler(async ({ context, data }) =>
    reviewShowcaseMembership(context.userId, data.review_id),
  );

// ── Owner writes ────────────────────────────────────────────
const createSchema = z.object({
  business_id: uuid,
  name: z.string().min(1).max(120),
  layout: z.enum(["badge", "carousel", "grid", "list"]),
});

export const createShowcaseFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createSchema.parse(d))
  .handler(async ({ context, data }) =>
    createShowcase(context.userId, data),
  );

const updateSchema = z.object({
  showcase_id: uuid,
  name: z.string().min(1).max(120).optional(),
  layout: z.enum(["badge", "carousel", "grid", "list"]).optional(),
  theme: z.enum(["dark", "light"]).optional(),
  accent: z.string().nullable().optional(),
  selection_mode: z.enum(["hand", "auto"]).optional(),
  auto_min_stars: z.number().int().min(1).max(5).optional(),
  auto_count: z.number().int().min(1).max(50).optional(),
  show_replies: z.boolean().optional(),
  allowed_domains: z.array(z.string()).optional(),
});

export const updateShowcaseFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => updateSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { showcase_id, ...patch } = data;
    return updateShowcase(context.userId, showcase_id, patch);
  });

export const deleteShowcaseFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => showcaseSchema.parse(d))
  .handler(async ({ context, data }) =>
    deleteShowcase(context.userId, data.showcase_id),
  );

const addItemSchema = z.object({ showcase_id: uuid, review_id: uuid });

export const addShowcaseItemFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => addItemSchema.parse(d))
  .handler(async ({ context, data }) =>
    addShowcaseItem(context.userId, data.showcase_id, data.review_id),
  );

const removeItemSchema = z.object({ showcase_id: uuid, review_id: uuid });

export const removeShowcaseItemFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => removeItemSchema.parse(d))
  .handler(async ({ context, data }) =>
    removeShowcaseItem(context.userId, data.showcase_id, data.review_id),
  );

const reorderSchema = z.object({
  showcase_id: uuid,
  review_ids: z.array(uuid),
});

export const reorderShowcaseItemsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => reorderSchema.parse(d))
  .handler(async ({ context, data }) =>
    reorderShowcaseItems(context.userId, data.showcase_id, data.review_ids),
  );
