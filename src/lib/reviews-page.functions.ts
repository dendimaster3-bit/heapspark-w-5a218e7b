/**
 * Phase 10 /reviews + /write-a-review server functions (thin wrappers).
 * Safe to import from client code (route loaders + components).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  fetchReviewsPage,
  fetchTopRatedThisMonth,
  searchBusinessesForReview,
  type ReviewsPageResult,
  type ReviewsPageReview,
  type TopRatedBusiness,
  type ReviewSearchHit,
} from "./reviews-page.server";

export type {
  ReviewsPageResult,
  ReviewsPageReview,
  TopRatedBusiness,
  ReviewSearchHit,
};

const reviewsPageSchema = z.object({
  page: z.number().int().min(1).optional(),
  category_slug: z.string().max(120).optional(),
  district_slug: z.string().max(120).optional(),
  min_rating: z.number().int().min(1).max(5).optional(),
});

/** Paginated newest published reviews (public). */
export const getReviewsPage = createServerFn({ method: "GET" })
  .validator((d) => reviewsPageSchema.parse(d))
  .handler(async ({ data }) => fetchReviewsPage(data));

/** Top-rated businesses this month (public). */
export const getTopRatedThisMonth = createServerFn({ method: "GET" }).handler(
  async () => fetchTopRatedThisMonth(6),
);

const searchSchema = z.object({ query: z.string().max(200) });

/** Live business search for the review picker (public). */
export const searchBusinessesForReviewFn = createServerFn({ method: "GET" })
  .validator((d) => searchSchema.parse(d))
  .handler(async ({ data }) => searchBusinessesForReview(data.query));
