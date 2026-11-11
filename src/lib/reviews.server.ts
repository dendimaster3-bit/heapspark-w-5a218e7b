/**
 * Phase 3 reviews server-only helpers.
 * Reads/writes reviews + review_reports, computes "verified" badges,
 * owner replies (admin client — bypasses the protect_review_body trigger),
 * and review insights for Pro/Premium.
 *
 * Per rules: handlers/helpers live in *.server.ts, createServerFn wrappers
 * in *.functions.ts.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { notify } from "./notifications.server";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface ReviewRow {
  id: string;
  business_id: string;
  user_id: string;
  author_name: string;
  author_avatar_url: string | null;
  rating: number;
  title: string;
  body: string;
  photos: string[] | null;
  source: string;
  reply: string | null;
  reply_at: string | null;
  status: string;
  report_count: number;
  created_at: string;
  updated_at: string;
  /** computed */
  verified?: boolean;
}

export interface ReviewWithStats {
  reviews: ReviewRow[];
  average: number | null;
  total: number;
  distribution: { star: number; count: number }[];
}

const REVIEW_SELECT =
  "id, business_id, user_id, author_name, author_avatar_url, rating, title, body, photos, source, reply, reply_at, status, report_count, created_at, updated_at";

/** Fetch visible reviews for a business, with stats. */
export async function fetchBusinessReviews(
  businessId: string,
): Promise<ReviewWithStats> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(REVIEW_SELECT)
    .eq("business_id", businessId)
    .eq("status", "visible")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[reviews] fetchBusinessReviews", error.message);
    return { reviews: [], average: null, total: 0, distribution: [] };
  }
  const reviews = (data ?? []) as unknown as ReviewRow[];
  return computeStats(reviews);
}

function computeStats(reviews: ReviewRow[]): ReviewWithStats {
  const total = reviews.length;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const average = total > 0 ? Math.round((sum / total) * 10) / 10 : null;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  return { reviews, average, total, distribution };
}

/** Create a review. Enforces: signed in, not own business, one per user, min body length. */
export async function createReview(
  userId: string,
  input: {
    business_id: string;
    rating: number;
    title: string;
    body: string;
    photos?: string[];
    source?: string;
    author_name: string;
    author_avatar_url?: string | null;
  },
): Promise<ReviewRow> {
  const supabase = makePublishableClient();

  // Cannot review own business
  const { data: bus } = await supabase
    .from("businesses")
    .select("owner_id, name")
    .eq("id", input.business_id)
    .maybeSingle();
  if (!bus) throw new Error("Business not found.");
  if (bus.owner_id === userId) {
    throw new Error("You cannot review your own business.");
  }

  // One review per user per business (UNIQUE constraint enforces, but give a friendly error)
  const { data: existing } = await supabase
    .from("reviews")
    .select("id")
    .eq("business_id", input.business_id)
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) {
    throw new Error(
      "You have already reviewed this business. You can edit your review instead.",
    );
  }

  if (input.body.trim().length < 30) {
    throw new Error("Your review must be at least 30 characters long.");
  }
  if (input.photos && input.photos.length > 3) {
    throw new Error("You can attach up to 3 photos.");
  }

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      business_id: input.business_id,
      user_id: userId,
      author_name: input.author_name,
      author_avatar_url: input.author_avatar_url ?? null,
      rating: input.rating,
      title: input.title,
      body: input.body,
      photos: input.photos ?? [],
      source: input.source ?? "profile",
      status: "visible",
    })
    .select(REVIEW_SELECT)
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already reviewed this business.");
    }
    throw new Error(`Failed to submit review: ${error.message}`);
  }
  const review = data as unknown as ReviewRow;

  // Notify the business owner (in-app + optional email).
  try {
    const db = await adminClient();
    const { data: bus } = await db
      .from("businesses")
      .select("owner_id, name, slug")
      .eq("id", input.business_id)
      .maybeSingle();
    const b = bus as {
      owner_id: string | null;
      name: string;
      slug: string;
    } | null;
    if (b?.owner_id) {
      await notify({
        userId: b.owner_id,
        event: "new-review",
        title: `New ${input.rating}★ review on ${b.name}`,
        body: input.title,
        link: `/dashboard/reviews`,
      });
    }
  } catch {
    /* never block a review on a notification failure */
  }
  return review;
}

/** Update your own review (author only — RLS + trigger enforce). */
export async function updateReview(
  userId: string,
  reviewId: string,
  patch: {
    rating?: number;
    title?: string;
    body?: string;
    photos?: string[];
  },
): Promise<ReviewRow> {
  const supabase = makePublishableClient();
  if (patch.body !== undefined && patch.body.trim().length < 30) {
    throw new Error("Your review must be at least 30 characters long.");
  }
  if (patch.photos && patch.photos.length > 3) {
    throw new Error("You can attach up to 3 photos.");
  }
  const update: {
    updated_at: string;
    rating?: number;
    title?: string;
    body?: string;
    photos?: string[];
  } = { updated_at: new Date().toISOString() };
  if (patch.rating !== undefined) update.rating = patch.rating;
  if (patch.title !== undefined) update.title = patch.title;
  if (patch.body !== undefined) update.body = patch.body;
  if (patch.photos !== undefined) update.photos = patch.photos;

  const { data, error } = await supabase
    .from("reviews")
    .update(update)
    .eq("id", reviewId)
    .eq("user_id", userId)
    .select(REVIEW_SELECT)
    .single();
  if (error) throw new Error(`Failed to update review: ${error.message}`);
  if (!data) throw new Error("Review not found or you do not own it.");
  return data as unknown as ReviewRow;
}

/** Delete your own review (author only). */
export async function deleteReview(
  userId: string,
  reviewId: string,
): Promise<{ ok: boolean }> {
  const supabase = makePublishableClient();
  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId)
    .eq("user_id", userId);
  if (error) throw new Error(`Failed to delete review: ${error.message}`);
  return { ok: true };
}

/** Report a review (one per user per review — UNIQUE enforces). */
export async function reportReview(
  userId: string,
  reviewId: string,
  reason?: string,
): Promise<{ ok: boolean }> {
  const supabase = makePublishableClient();
  const { error } = await supabase.from("review_reports").insert({
    review_id: reviewId,
    reporter_user_id: userId,
    reason: reason ?? null,
    status: "pending",
  });
  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already reported this review.");
    }
    throw new Error(`Failed to report review: ${error.message}`);
  }
  return { ok: true };
}

/** Owner reply to a review. Uses admin client to bypass the protect_review_body trigger. */
export async function replyToReview(
  ownerId: string,
  reviewId: string,
  replyText: string,
): Promise<ReviewRow> {
  const db = await adminClient();
  // Verify the review belongs to a business this user owns
  const { data: review } = await db
    .from("reviews")
    .select("id, business_id")
    .eq("id", reviewId)
    .maybeSingle();
  if (!review) throw new Error("Review not found.");

  const { data: bus } = await db
    .from("businesses")
    .select("owner_id")
    .eq("id", review.business_id)
    .maybeSingle();
  if (!bus || bus.owner_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this business.");
  }

  const { data, error } = await db
    .from("reviews")
    .update({
      reply: replyText,
      reply_at: new Date().toISOString(),
      reply_user_id: ownerId,
    })
    .eq("id", reviewId)
    .select(REVIEW_SELECT)
    .single();
  if (error) throw new Error(`Failed to post reply: ${error.message}`);
  return data as unknown as ReviewRow;
}

/** Fetch all reviews for businesses owned by the user (Business mode). */
export async function fetchOwnerReviews(
  ownerId: string,
): Promise<(ReviewRow & { business_name: string; business_slug: string })[]> {
  const db = await adminClient();
  const { data: businesses } = await db
    .from("businesses")
    .select("id, name, slug")
    .eq("owner_id", ownerId);
  if (!businesses || businesses.length === 0) return [];

  const ids = businesses.map((b) => b.id);
  const nameMap = new Map(
    businesses.map((b) => [b.id, { name: b.name, slug: b.slug }]),
  );

  const { data, error } = await db
    .from("reviews")
    .select(REVIEW_SELECT)
    .in("business_id", ids)
    .order("created_at", { ascending: false });
  if (error || !data) return [];

  return (data as unknown as ReviewRow[]).map((r) => ({
    ...r,
    business_name: nameMap.get(r.business_id)?.name ?? "",
    business_slug: nameMap.get(r.business_id)?.slug ?? "",
  }));
}

/** Fetch all reviews written by a user (Customer mode). */
export async function fetchMyReviews(
  userId: string,
): Promise<(ReviewRow & { business_name: string; business_slug: string })[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("reviews")
    .select(`${REVIEW_SELECT}, business_id`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];

  const rows = data as unknown as (ReviewRow & { business_id: string })[];
  const ids = [...new Set(rows.map((r) => r.business_id))];
  if (ids.length === 0) return [];

  const { data: businesses } = await db
    .from("businesses")
    .select("id, name, slug")
    .in("id", ids);
  const nameMap = new Map(
    (businesses ?? []).map((b) => [b.id, { name: b.name, slug: b.slug }]),
  );

  return rows.map((r) => ({
    ...r,
    business_name: nameMap.get(r.business_id)?.name ?? "",
    business_slug: nameMap.get(r.business_id)?.slug ?? "",
  }));
}

/** Fetch reported reviews for admin moderation. */
export async function fetchReportedReviews(): Promise<
  {
    review: ReviewRow;
    reports: {
      id: string;
      reason: string | null;
      reporter_user_id: string;
      created_at: string;
      status: string;
    }[];
  }[]
> {
  const db = await adminClient();
  const { data: reports, error } = await db
    .from("review_reports")
    .select("id, review_id, reason, reporter_user_id, created_at, status")
    .order("created_at", { ascending: false });
  if (error || !reports) return [];

  const reviewIds = [...new Set(reports.map((r) => r.review_id))];
  if (reviewIds.length === 0) return [];

  const { data: reviewRows } = await db
    .from("reviews")
    .select(`${REVIEW_SELECT}, business_id`)
    .in("id", reviewIds);

  const reviewMap = new Map(
    (reviewRows ?? []).map((r) => [(r as { id: string }).id, r]),
  );

  const grouped = new Map<string, typeof reports>();
  for (const rep of reports) {
    const arr = grouped.get(rep.review_id) ?? [];
    arr.push(rep);
    grouped.set(rep.review_id, arr);
  }

  const result: {
    review: ReviewRow;
    reports: {
      id: string;
      reason: string | null;
      reporter_user_id: string;
      created_at: string;
      status: string;
    }[];
  }[] = [];
  for (const [reviewId, reps] of grouped) {
    const rv = reviewMap.get(reviewId) as unknown as ReviewRow | undefined;
    if (!rv) continue;
    result.push({
      review: rv,
      reports: reps.map((r) => ({
        id: r.id,
        reason: r.reason,
        reporter_user_id: r.reporter_user_id,
        created_at: r.created_at,
        status: r.status,
      })),
    });
  }
  return result;
}

/** Admin: dismiss reports on a review (mark reviewed) and optionally unhide. */
export async function resolveReviewReports(
  reviewId: string,
  action: "dismiss" | "keep_hidden",
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  await db
    .from("review_reports")
    .update({ status: action === "dismiss" ? "dismissed" : "reviewed" })
    .eq("review_id", reviewId);
  if (action === "dismiss") {
    await db
      .from("reviews")
      .update({ status: "visible", report_count: 0 })
      .eq("id", reviewId);
  }
  return { ok: true };
}

/** Admin: permanently hide a review. */
export async function hideReview(reviewId: string): Promise<{ ok: boolean }> {
  const db = await adminClient();
  await db.from("reviews").update({ status: "hidden" }).eq("id", reviewId);
  return { ok: true };
}

/** Review insights for Pro/Premium: rating over time, reply rate, by source. */
export async function fetchReviewInsights(businessId: string): Promise<{
  byMonth: { month: string; avg: number; count: number }[];
  replyRate: number;
  bySource: { source: string; count: number; avg: number }[];
  total: number;
}> {
  const db = await adminClient();
  const { data, error } = await db
    .from("reviews")
    .select("rating, source, reply, created_at")
    .eq("business_id", businessId)
    .eq("status", "visible")
    .order("created_at", { ascending: true });
  if (error || !data) {
    return { byMonth: [], replyRate: 0, bySource: [], total: 0 };
  }
  const rows = data as {
    rating: number;
    source: string;
    reply: string | null;
    created_at: string;
  }[];
  const total = rows.length;

  // by month
  const monthMap = new Map<string, { sum: number; count: number }>();
  for (const r of rows) {
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const cur = monthMap.get(key) ?? { sum: 0, count: 0 };
    cur.sum += r.rating;
    cur.count += 1;
    monthMap.set(key, cur);
  }
  const byMonth = [...monthMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, v]) => ({
      month,
      avg: Math.round((v.sum / v.count) * 10) / 10,
      count: v.count,
    }));

  // reply rate
  const withReply = rows.filter(
    (r) => r.reply && r.reply.trim().length > 0,
  ).length;
  const replyRate = total > 0 ? Math.round((withReply / total) * 100) : 0;

  // by source
  const sourceMap = new Map<string, { sum: number; count: number }>();
  for (const r of rows) {
    const src = r.source || "profile";
    const cur = sourceMap.get(src) ?? { sum: 0, count: 0 };
    cur.sum += r.rating;
    cur.count += 1;
    sourceMap.set(src, cur);
  }
  const bySource = [...sourceMap.entries()].map(([source, v]) => ({
    source,
    count: v.count,
    avg: Math.round((v.sum / v.count) * 10) / 10,
  }));

  return { byMonth, replyRate, bySource, total };
}
