/**
 * Phase 10 /reviews + /write-a-review server-only helpers.
 * Public reads of the newest published reviews across Heapspark (with business
 * name/slug/category/district), top-rated businesses this month, and a live
 * business search for the "Which business are you reviewing?" box.
 *
 * All reads use the publishable client (public RLS).
 */
import { createClient } from "@supabase/supabase-js";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing Cloud env: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface ReviewsPageReview {
  id: string;
  rating: number;
  title: string;
  body: string;
  author_name: string;
  author_avatar_url: string | null;
  created_at: string;
  source: string;
  reply: string | null;
  reply_at: string | null;
  photos: string[] | null;
  business_id: string;
  business_name: string;
  business_slug: string;
  category_slug: string | null;
  district_slug: string | null;
}

export interface ReviewsPageResult {
  reviews: ReviewsPageReview[];
  total: number;
  hasMore: boolean;
}

export interface TopRatedBusiness {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  category_slug: string | null;
  district_slug: string | null;
  rating: number | null;
  review_count: number | null;
}

export interface ReviewSearchHit {
  id: string;
  slug: string;
  name: string;
  category_slug: string | null;
  district_slug: string | null;
  locality_slug: string | null;
  logo: string | null;
}

const REVIEW_SELECT =
  "id, rating, title, body, author_name, author_avatar_url, created_at, source, reply, reply_at, photos, business_id";

/**
 * Newest published reviews across all businesses, paginated (20/page).
 * Optional filters: category_slug, district_slug, min_rating (1-5).
 */
export async function fetchReviewsPage(params: {
  page?: number;
  category_slug?: string;
  district_slug?: string;
  min_rating?: number;
}): Promise<ReviewsPageResult> {
  const supabase = makePublishableClient();
  const page = Math.max(1, params.page ?? 1);
  const perPage = 20;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  // Reviews are filtered by business category/district, so we may need to
  // resolve business ids first when a category or district filter is set.
  let businessIds: string[] | null = null;
  if (params.category_slug || params.district_slug) {
    let bq = supabase.from("businesses").select("id").eq("status", "active");
    if (params.category_slug) bq = bq.eq("category_slug", params.category_slug);
    if (params.district_slug) bq = bq.eq("district_slug", params.district_slug);
    const { data: biz, error: bErr } = await bq;
    if (bErr || !biz) return { reviews: [], total: 0, hasMore: false };
    businessIds = biz.map((b) => b.id);
    if (businessIds.length === 0)
      return { reviews: [], total: 0, hasMore: false };
  }

  let q = supabase
    .from("reviews")
    .select(REVIEW_SELECT, { count: "exact" })
    .eq("status", "visible")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (businessIds) q = q.in("business_id", businessIds);
  if (params.min_rating) q = q.gte("rating", params.min_rating);

  const { data, count, error } = await q;
  if (error || !data) {
    console.error("[reviews-page] fetch", error?.message);
    return { reviews: [], total: 0, hasMore: false };
  }

  const rows = data as {
    id: string;
    rating: number;
    title: string;
    body: string;
    author_name: string;
    author_avatar_url: string | null;
    created_at: string;
    source: string;
    reply: string | null;
    reply_at: string | null;
    photos: string[] | null;
    business_id: string;
  }[];

  if (rows.length === 0)
    return { reviews: [], total: count ?? 0, hasMore: false };

  // Attach business name/slug/category/district.
  const bizIds = [...new Set(rows.map((r) => r.business_id))];
  const { data: biz } = await supabase
    .from("businesses")
    .select("id, name, slug, category_slug, district_slug")
    .in("id", bizIds);
  const bizMap = new Map(
    (biz ?? []).map(
      (b: {
        id: string;
        name: string;
        slug: string;
        category_slug: string | null;
        district_slug: string | null;
      }) => [b.id, b],
    ),
  );

  const reviews: ReviewsPageReview[] = rows.map((r) => {
    const b = bizMap.get(r.business_id);
    return {
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      author_name: r.author_name,
      author_avatar_url: r.author_avatar_url,
      created_at: r.created_at,
      source: r.source,
      reply: r.reply,
      reply_at: r.reply_at,
      photos: r.photos,
      business_id: r.business_id,
      business_name: b?.name ?? "Business",
      business_slug: b?.slug ?? "",
      category_slug: b?.category_slug ?? null,
      district_slug: b?.district_slug ?? null,
    };
  });

  const total = count ?? 0;
  return { reviews, total, hasMore: from + reviews.length < total };
}

/**
 * Top-rated businesses this month: businesses that received at least one
 * visible review in the last ~30 days, ranked by rating then review_count.
 */
export async function fetchTopRatedThisMonth(
  limit = 6,
): Promise<TopRatedBusiness[]> {
  const supabase = makePublishableClient();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  // Businesses reviewed in the last 30 days.
  const { data: recent, error } = await supabase
    .from("reviews")
    .select("business_id")
    .eq("status", "visible")
    .gte("created_at", since);
  if (error || !recent) return [];
  const ids = [...new Set(recent.map((r) => r.business_id))];
  if (ids.length === 0) return [];

  const { data: biz } = await supabase
    .from("businesses")
    .select(
      "id, slug, name, logo, category_slug, district_slug, rating, review_count",
    )
    .eq("status", "active")
    .in("id", ids);
  if (!biz) return [];

  return (biz as TopRatedBusiness[])
    .filter((b) => b.rating != null && (b.review_count ?? 0) >= 1)
    .sort((a, b) => {
      const ra = a.rating ?? 0;
      const rb = b.rating ?? 0;
      if (rb !== ra) return rb - ra;
      return (b.review_count ?? 0) - (a.review_count ?? 0);
    })
    .slice(0, limit);
}

/**
 * Live business search for the "Which business are you reviewing?" box.
 * Matches name (ilike) across active businesses; returns up to 8 hits.
 */
export async function searchBusinessesForReview(
  query: string,
): Promise<ReviewSearchHit[]> {
  const supabase = makePublishableClient();
  const q = query.trim();
  if (q.length < 2) return [];
  const { data, error } = await supabase
    .from("businesses")
    .select("id, slug, name, category_slug, district_slug, locality_slug, logo")
    .eq("status", "active")
    .ilike("name", `%${q}%`)
    .order("rating", { ascending: false, nullsFirst: false })
    .order("review_count", { ascending: false, nullsFirst: false })
    .limit(8);
  if (error || !data) return [];
  return data as ReviewSearchHit[];
}
