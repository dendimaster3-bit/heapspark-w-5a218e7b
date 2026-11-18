/**
 * Homepage aggregation server-only helpers.
 * Returns the data the homepage needs in a single round-trip:
 *  - latest published reviews (with business name/slug + verified + reply)
 *  - newest open jobs (2)
 *  - newest live sale listings (2)
 *  - top launches today/this week (2)
 *  - active business + published review counts (for the stats strip)
 *
 * All reads are public (publishable client, RLS-enforced).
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

export interface HomepageReview {
  id: string;
  rating: number;
  title: string;
  body: string;
  author_name: string;
  author_avatar_url: string | null;
  created_at: string;
  source: string;
  reply: string | null;
  photos: string[] | null;
  business_id: string;
  business_name: string;
  business_slug: string;
  verified: boolean;
}

export interface HomepageJob {
  id: string;
  slug: string;
  title: string;
  job_type: string;
  district_slug: string;
  salary_min_rs: number | null;
  salary_max_rs: number | null;
  salary_visible: boolean;
  created_at: string;
  business_name: string;
  business_slug: string;
  business_logo: string | null;
}

export interface HomepageSale {
  id: string;
  slug: string;
  display_title: string;
  industry: string;
  district_slug: string;
  asking_price_rs: number;
  is_confidential: boolean;
  created_at: string;
}

export interface HomepageLaunch {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  logo: string | null;
  upvote_count: number;
  launch_date: string;
  business_name: string | null;
  business_slug: string | null;
}

export interface HomepageData {
  reviews: HomepageReview[];
  jobs: HomepageJob[];
  sales: HomepageSale[];
  launches: HomepageLaunch[];
  activeBusinessCount: number;
  publishedReviewCount: number;
}

/**
 * Latest published reviews with at least 60 chars of body, at most one per
 * business, newest first. Returns up to `limit` rows.
 */
export async function fetchHomepageReviews(
  limit = 4,
): Promise<HomepageReview[]> {
  const supabase = makePublishableClient();
  // Fetch a wider window then de-duplicate by business in JS.
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, title, body, author_name, author_avatar_url, created_at, source, reply, photos, business_id",
    )
    .eq("status", "visible")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error || !data) return [];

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
    photos: string[] | null;
    business_id: string;
  }[];

  // Filter: body >= 60 chars, one per business.
  const seenBusiness = new Set<string>();
  const filtered: typeof rows = [];
  for (const r of rows) {
    if ((r.body ?? "").trim().length < 60) continue;
    if (seenBusiness.has(r.business_id)) continue;
    seenBusiness.add(r.business_id);
    filtered.push(r);
    if (filtered.length >= limit) break;
  }
  if (filtered.length === 0) return [];

  // Attach business name/slug.
  const bizIds = [...new Set(filtered.map((r) => r.business_id))];
  const { data: biz } = await supabase
    .from("businesses")
    .select("id, name, slug")
    .in("id", bizIds);
  const bizMap = new Map(
    (biz ?? []).map((b: { id: string; name: string; slug: string }) => [
      b.id,
      b,
    ]),
  );

  return filtered.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    author_name: r.author_name,
    author_avatar_url: r.author_avatar_url,
    created_at: r.created_at,
    source: r.source,
    reply: r.reply,
    photos: r.photos,
    business_id: r.business_id,
    business_name: bizMap.get(r.business_id)?.name ?? "Business",
    business_slug: bizMap.get(r.business_id)?.slug ?? "",
    verified: r.source === "stand",
  }));
}

/** Newest open jobs (status open), up to `limit`. */
export async function fetchHomepageJobs(limit = 2): Promise<HomepageJob[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("jobs")
    .select(
      "id, slug, title, job_type, district_slug, salary_min_rs, salary_max_rs, salary_visible, status, created_at, business_id",
    )
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];

  const rows = data as {
    id: string;
    slug: string;
    title: string;
    job_type: string;
    district_slug: string;
    salary_min_rs: number | null;
    salary_max_rs: number | null;
    salary_visible: boolean;
    status: string;
    created_at: string;
    business_id: string;
  }[];

  const bizIds = [...new Set(rows.map((r) => r.business_id))];
  const { data: biz } = await supabase
    .from("businesses")
    .select("id, name, slug, logo")
    .in("id", bizIds);
  const bizMap = new Map(
    (biz ?? []).map(
      (b: { id: string; name: string; slug: string; logo: string | null }) => [
        b.id,
        b,
      ],
    ),
  );

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    job_type: r.job_type,
    district_slug: r.district_slug,
    salary_min_rs: r.salary_min_rs,
    salary_max_rs: r.salary_max_rs,
    salary_visible: r.salary_visible,
    created_at: r.created_at,
    business_name: bizMap.get(r.business_id)?.name ?? "Business",
    business_slug: bizMap.get(r.business_id)?.slug ?? "",
    business_logo: bizMap.get(r.business_id)?.logo ?? null,
  }));
}

/** Newest live sale listings, up to `limit`. */
export async function fetchHomepageSales(limit = 2): Promise<HomepageSale[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("business_sales")
    .select(
      "id, slug, title, industry, district_slug, asking_price_rs, is_confidential, status, created_at",
    )
    .eq("status", "live")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];

  const rows = data as {
    id: string;
    slug: string;
    title: string;
    industry: string;
    district_slug: string;
    asking_price_rs: number;
    is_confidential: boolean;
    status: string;
    created_at: string;
  }[];

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    display_title: r.is_confidential ? "Confidential business" : r.title,
    industry: r.industry,
    district_slug: r.district_slug,
    asking_price_rs: r.asking_price_rs,
    is_confidential: r.is_confidential,
    created_at: r.created_at,
  }));
}

/** Top launches by upvotes (today, falling back to this week), up to `limit`. */
export async function fetchHomepageLaunches(
  limit = 2,
): Promise<HomepageLaunch[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("launches")
    .select(
      "id, slug, name, tagline, logo, upvote_count, launch_date, status, business_id, maker_user_id",
    )
    .in("status", ["scheduled", "live", "archived"])
    .order("upvote_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50);
  if (error || !data) return [];

  const rows = data as {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    logo: string | null;
    upvote_count: number;
    launch_date: string;
    status: string;
    business_id: string | null;
    maker_user_id: string;
  }[];

  // Effective status: scheduled → live → archived on read.
  const muOffset = 4 * 60 * 60 * 1000;
  const now = Date.now();
  const muNow = new Date(now + muOffset);
  const muTodayStart = Date.UTC(
    muNow.getUTCFullYear(),
    muNow.getUTCMonth(),
    muNow.getUTCDate(),
  );
  const weekAgoStart = muTodayStart - 7 * 24 * 60 * 60 * 1000;

  const effective = rows
    .map((r) => {
      let status = r.status;
      if (r.status === "scheduled") {
        const ld = new Date(r.launch_date).getTime();
        if (ld <= muTodayStart) status = "live";
      }
      if (status === "live") {
        const age = now - new Date(r.launch_date).getTime();
        if (age > 7 * 24 * 60 * 60 * 1000) status = "archived";
      }
      return { ...r, status };
    })
    .filter((r) => r.status === "live");

  // Prefer today's launches; fall back to this week.
  const today = effective.filter(
    (r) => new Date(r.launch_date).getTime() >= muTodayStart,
  );
  const week = effective.filter(
    (r) => new Date(r.launch_date).getTime() >= weekAgoStart,
  );
  const pool =
    today.length >= limit ? today : week.length >= limit ? week : effective;

  const top = pool.slice(0, limit);
  if (top.length === 0) return [];

  // Attach business name/slug.
  const bizIds = [
    ...new Set(top.map((l) => l.business_id).filter(Boolean) as string[]),
  ];
  let bizRes: { data: { id: string; name: string; slug: string }[] | null } = {
    data: [],
  };
  if (bizIds.length > 0) {
    bizRes = await supabase
      .from("businesses")
      .select("id, name, slug")
      .in("id", bizIds);
  }
  const { data: biz } = bizRes;
  const bizMap = new Map(
    (biz ?? []).map((b: { id: string; name: string; slug: string }) => [
      b.id,
      b,
    ]),
  );

  return top.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    tagline: r.tagline,
    logo: r.logo,
    upvote_count: r.upvote_count,
    launch_date: r.launch_date,
    business_name: r.business_id
      ? (bizMap.get(r.business_id)?.name ?? null)
      : null,
    business_slug: r.business_id
      ? (bizMap.get(r.business_id)?.slug ?? null)
      : null,
  }));
}

/** Active business count (status = active). */
export async function fetchActiveBusinessCount(): Promise<number> {
  const supabase = makePublishableClient();
  const { count, error } = await supabase
    .from("businesses")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");
  if (error) return 0;
  return count ?? 0;
}

/** Published review count (status = visible). */
export async function fetchPublishedReviewCount(): Promise<number> {
  const supabase = makePublishableClient();
  const { count, error } = await supabase
    .from("reviews")
    .select("id", { count: "exact", head: true })
    .eq("status", "visible");
  if (error) return 0;
  return count ?? 0;
}

/** Aggregate everything the homepage needs in parallel. */
export async function fetchHomepageData(): Promise<HomepageData> {
  const [
    reviews,
    jobs,
    sales,
    launches,
    activeBusinessCount,
    publishedReviewCount,
  ] = await Promise.all([
    fetchHomepageReviews(4),
    fetchHomepageJobs(2),
    fetchHomepageSales(2),
    fetchHomepageLaunches(2),
    fetchActiveBusinessCount(),
    fetchPublishedReviewCount(),
  ]);
  return {
    reviews,
    jobs,
    sales,
    launches,
    activeBusinessCount,
    publishedReviewCount,
  };
}
