/**
 * Phase 3 reviews server functions (thin wrappers).
 * Public reads for business reviews; authed writes for create/edit/delete/report/reply;
 * admin functions for moderation + insights.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isSuperadmin } from "./phase2c.server";
import {
  createReview,
  deleteReview,
  fetchBusinessReviews,
  fetchMyReviews,
  fetchOwnerReviews,
  fetchReportedReviews,
  fetchReviewInsights,
  hideReview,
  reportReview,
  replyToReview,
  resolveReviewReports,
  updateReview,
  type ReviewRow,
  type ReviewWithStats,
} from "./reviews.server";

export type { ReviewRow, ReviewWithStats };

// ── Public reads ────────────────────────────────────────────
const businessIdSchema = z.object({ business_id: z.string().uuid() });

export const getBusinessReviews = createServerFn({ method: "GET" })
  .validator((d) => businessIdSchema.parse(d))
  .handler(async ({ data }) => fetchBusinessReviews(data.business_id));

// ── Create review (authed) ───────────────────────────────────
const createReviewSchema = z.object({
  business_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(200),
  body: z.string().min(30).max(5000),
  photos: z.array(z.string().url()).max(3).optional(),
  source: z.enum(["profile", "widget", "nfc"]).optional(),
  author_name: z.string().min(1).max(120),
  author_avatar_url: z.string().url().nullable().optional(),
});

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createReviewSchema.parse(d))
  .handler(async ({ context, data }) => {
    return createReview(context.userId, data);
  });

// ── Update own review (authed) ───────────────────────────────
const updateReviewSchema = z.object({
  review_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().min(1).max(200).optional(),
  body: z.string().min(30).max(5000).optional(),
  photos: z.array(z.string().url()).max(3).optional(),
});

export const editReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => updateReviewSchema.parse(d))
  .handler(async ({ context, data }) => {
    return updateReview(context.userId, data.review_id, data);
  });

// ── Delete own review (authed) ──────────────────────────────
const deleteReviewSchema = z.object({ review_id: z.string().uuid() });

export const removeReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => deleteReviewSchema.parse(d))
  .handler(async ({ context, data }) => {
    return deleteReview(context.userId, data.review_id);
  });

// ── Report a review (authed) ─────────────────────────────────
const reportSchema = z.object({
  review_id: z.string().uuid(),
  reason: z.string().max(500).optional(),
});

export const reportReviewFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => reportSchema.parse(d))
  .handler(async ({ context, data }) => {
    return reportReview(context.userId, data.review_id, data.reason);
  });

// ── Owner reply (authed) ────────────────────────────────────
const replySchema = z.object({
  review_id: z.string().uuid(),
  reply: z.string().min(1).max(2000),
});

export const postReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => replySchema.parse(d))
  .handler(async ({ context, data }) => {
    return replyToReview(context.userId, data.review_id, data.reply);
  });

// ── Business mode: owner's reviews (authed) ─────────────────
export const getOwnerReviews = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchOwnerReviews(context.userId));

// ── Customer mode: my reviews (authed) ──────────────────────
export const getMyReviews = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchMyReviews(context.userId));

// ── Admin moderation (authed + superadmin) ──────────────────
async function requireSuperadminFn(userId: string) {
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

export const getReportedReviews = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadminFn(context.userId);
    return fetchReportedReviews();
  });

const resolveSchema = z.object({
  review_id: z.string().uuid(),
  action: z.enum(["dismiss", "keep_hidden"]),
});

export const resolveReports = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => resolveSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadminFn(context.userId);
    return resolveReviewReports(data.review_id, data.action);
  });

const hideSchema = z.object({ review_id: z.string().uuid() });

export const adminHideReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => hideSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadminFn(context.userId);
    return hideReview(data.review_id);
  });

// ── Review insights (authed owner; Pro/Premium gated by caller) ─
const insightsSchema = z.object({ business_id: z.string().uuid() });

export const getReviewInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => insightsSchema.parse(d))
  .handler(async ({ context, data }) => {
    // Verify ownership
    const { data: bus } = await context.supabase
      .from("businesses")
      .select("owner_id")
      .eq("id", data.business_id)
      .maybeSingle();
    if (!bus || bus.owner_id !== context.userId) {
      throw new Error("Unauthorized: you do not own this business.");
    }
    return fetchReviewInsights(data.business_id);
  });
