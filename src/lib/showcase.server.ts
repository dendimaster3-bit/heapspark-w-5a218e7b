/**
 * Phase 4B Review showcase server-only helpers.
 * Owners CRUD showcases + items; public read builds the embed payload
 * (business overall stats + chosen reviews that are still published).
 * Plan limits enforced via features.server canUse/limit.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  getActivePlanForBusiness,
  getPlanFeaturesMatrix,
  type PlanName,
} from "./features.server";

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

export interface ShowcaseRow {
  id: string;
  business_id: string;
  name: string;
  layout: string;
  theme: string;
  accent: string | null;
  selection_mode: string;
  auto_min_stars: number;
  auto_count: number;
  show_replies: boolean;
  allowed_domains: string[];
  views: number;
  clicks: number;
  created_at: string;
  updated_at: string;
}

export interface ShowcaseItemRow {
  id: string;
  showcase_id: string;
  review_id: string;
  sort_order: number;
  review: {
    id: string;
    author_name: string;
    author_avatar_url: string | null;
    rating: number;
    title: string;
    body: string;
    photos: string[] | null;
    source: string;
    reply: string | null;
    reply_at: string | null;
    verified: boolean;
    created_at: string;
    updated_at: string;
  };
}

export interface ShowcaseLimits {
  plan: PlanName;
  currentCount: number;
  countLimit: number | null;
  picksLimit: number | null;
  allowedLayouts: string[];
}

const ALL_LAYOUTS = ["badge", "carousel", "grid", "list"];

const SHOWCASE_SELECT =
  "id, business_id, name, layout, theme, accent, selection_mode, auto_min_stars, auto_count, show_replies, allowed_domains, views, clicks, created_at, updated_at";

function layoutName(n: number): string[] {
  // showcase_layouts is a count of layouts the plan can use, in priority order
  const order = ["badge", "carousel", "grid", "list"];
  return order.slice(0, Math.min(n, order.length));
}

/** Verify the signed-in user owns the business. */
async function assertOwnsBusiness(
  supabase: ReturnType<typeof makePublishableClient>,
  userId: string,
  businessId: string,
): Promise<void> {
  const { data } = await supabase
    .from("businesses")
    .select("owner_id")
    .eq("id", businessId)
    .maybeSingle();
  if (!data || data.owner_id !== userId) {
    throw new Error("Unauthorized: you do not own this business.");
  }
}

export async function fetchOwnerShowcases(
  userId: string,
): Promise<ShowcaseRow[]> {
  const supabase = makePublishableClient();
  const { data: biz } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", userId);
  const ids = (biz ?? []).map((b) => (b as { id: string }).id);
  if (ids.length === 0) return [];
  const supaAny = supabase as unknown as {
    from: (t: string) => {
      select: (c: string) => {
        in: (
          c: string,
          v: string[],
        ) => {
          order: (
            c: string,
            o: { ascending: boolean },
          ) => Promise<{ data: unknown[]; error: { message: string } | null }>;
        };
      };
    };
  };
  const { data, error } = await supaAny
    .from("review_showcases")
    .select(SHOWCASE_SELECT)
    .in("business_id", ids)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as ShowcaseRow[];
}

export async function fetchShowcaseLimits(
  businessId: string,
): Promise<ShowcaseLimits> {
  const matrix = await getPlanFeaturesMatrix();
  const plan = await getActivePlanForBusiness(businessId);
  const feats = matrix[plan];
  const supabase = makePublishableClient();
  const { count } = await supabase
    .from("review_showcases")
    .select("id", { count: "exact", head: true })
    .eq("business_id", businessId);
  return {
    plan,
    currentCount: count ?? 0,
    countLimit: feats.showcase_count,
    picksLimit: feats.showcase_max_picks,
    allowedLayouts: layoutName(feats.showcase_layouts),
  } as ShowcaseLimits;
}

export async function createShowcase(
  userId: string,
  input: { business_id: string; name: string; layout: string },
): Promise<ShowcaseRow> {
  const supabase = makePublishableClient();
  await assertOwnsBusiness(supabase, userId, input.business_id);
  const limits = await fetchShowcaseLimits(input.business_id);
  const countLimit = limits.countLimit ?? Infinity;
  if (limits.currentCount >= countLimit) {
    throw new Error(
      `Your ${limits.plan} plan allows ${limits.countLimit === null ? "unlimited" : limits.countLimit} showcase(s). Upgrade to create more.`,
    );
  }
  if (!limits.allowedLayouts.includes(input.layout)) {
    throw new Error(
      `The ${limits.plan} plan does not include the ${input.layout} layout. Upgrade to unlock it.`,
    );
  }
  const supaAny = supabase as unknown as {
    from: (t: string) => {
      insert: (row: Record<string, unknown>) => {
        select: (c: string) => {
          single: () => Promise<{
            data: unknown;
            error: { message: string } | null;
          }>;
        };
      };
    };
  };
  const { data, error } = await supaAny
    .from("review_showcases")
    .insert({
      business_id: input.business_id,
      name: input.name.trim(),
      layout: input.layout,
    })
    .select(SHOWCASE_SELECT)
    .single();
  if (error) throw new Error(error.message);
  return data as ShowcaseRow;
}

export async function updateShowcase(
  userId: string,
  showcaseId: string,
  patch: Partial<{
    name: string;
    layout: string;
    theme: string;
    accent: string | null;
    selection_mode: string;
    auto_min_stars: number;
    auto_count: number;
    show_replies: boolean;
    allowed_domains: string[];
  }>,
): Promise<ShowcaseRow> {
  const supabase = makePublishableClient();
  const { data: sc } = await supabase
    .from("review_showcases")
    .select("business_id")
    .eq("id", showcaseId)
    .maybeSingle();
  if (!sc) throw new Error("Showcase not found.");
  await assertOwnsBusiness(
    supabase,
    userId,
    (sc as { business_id: string }).business_id,
  );

  if (patch.layout) {
    const limits = await fetchShowcaseLimits(
      (sc as { business_id: string }).business_id,
    );
    if (!limits.allowedLayouts.includes(patch.layout)) {
      throw new Error(
        `The ${limits.plan} plan does not include the ${patch.layout} layout.`,
      );
    }
  }

  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) update.name = patch.name;
  if (patch.layout !== undefined) update.layout = patch.layout;
  if (patch.theme !== undefined) update.theme = patch.theme;
  if (patch.accent !== undefined) update.accent = patch.accent;
  if (patch.selection_mode !== undefined)
    update.selection_mode = patch.selection_mode;
  if (patch.auto_min_stars !== undefined)
    update.auto_min_stars = patch.auto_min_stars;
  if (patch.auto_count !== undefined) update.auto_count = patch.auto_count;
  if (patch.show_replies !== undefined)
    update.show_replies = patch.show_replies;
  if (patch.allowed_domains !== undefined)
    update.allowed_domains = patch.allowed_domains;

  const supaAny = supabase as unknown as {
    from: (t: string) => {
      update: (patch: Record<string, unknown>) => {
        eq: (
          c: string,
          v: string,
        ) => {
          select: (c: string) => {
            single: () => Promise<{
              data: unknown;
              error: { message: string } | null;
            }>;
          };
        };
      };
    };
  };
  const { data, error } = await supaAny
    .from("review_showcases")
    .update(update)
    .eq("id", showcaseId)
    .select(SHOWCASE_SELECT)
    .single();
  if (error) throw new Error(error.message);
  return data as ShowcaseRow;
}

export async function deleteShowcase(
  userId: string,
  showcaseId: string,
): Promise<void> {
  const supabase = makePublishableClient();
  const { data: sc } = await supabase
    .from("review_showcases")
    .select("business_id")
    .eq("id", showcaseId)
    .maybeSingle();
  if (!sc) return;
  await assertOwnsBusiness(
    supabase,
    userId,
    (sc as { business_id: string }).business_id,
  );
  const { error } = await supabase
    .from("review_showcases")
    .delete()
    .eq("id", showcaseId);
  if (error) throw new Error(error.message);
}

const ITEM_REVIEW_SELECT =
  "id, author_name, author_avatar_url, rating, title, body, photos, source, reply, reply_at, status, report_count, created_at, updated_at";

export async function fetchShowcaseItems(
  showcaseId: string,
): Promise<ShowcaseItemRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("review_showcase_items")
    .select(
      `id, showcase_id, review_id, sort_order, review:reviews!review_showcase_items_review_id_fkey(${ITEM_REVIEW_SELECT})`,
    )
    .eq("showcase_id", showcaseId)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as unknown as Array<{
    id: string;
    showcase_id: string;
    review_id: string;
    sort_order: number;
    review: Record<string, unknown> | null;
  }>;
  return rows
    .filter(
      (r) => r.review && (r.review as { status: string }).status === "visible",
    )
    .map((r) => ({
      id: r.id,
      showcase_id: r.showcase_id,
      review_id: r.review_id,
      sort_order: r.sort_order,
      review: {
        ...(r.review as Record<string, unknown>),
        verified: false,
      } as ShowcaseItemRow["review"],
    }));
}

export async function addShowcaseItem(
  userId: string,
  showcaseId: string,
  reviewId: string,
): Promise<void> {
  const supabase = makePublishableClient();
  const { data: sc } = await supabase
    .from("review_showcases")
    .select("business_id, selection_mode")
    .eq("id", showcaseId)
    .maybeSingle();
  if (!sc) throw new Error("Showcase not found.");
  const row = sc as { business_id: string; selection_mode: string };
  await assertOwnsBusiness(supabase, userId, row.business_id);

  // Verify the review belongs to this business
  const { data: rev } = await supabase
    .from("reviews")
    .select("business_id, status")
    .eq("id", reviewId)
    .maybeSingle();
  if (!rev) throw new Error("Review not found.");
  const r = rev as { business_id: string; status: string };
  if (r.business_id !== row.business_id) {
    throw new Error("This review does not belong to your business.");
  }
  if (r.status !== "visible") {
    throw new Error("This review is not currently published.");
  }

  // Enforce picks limit for hand mode
  if (row.selection_mode === "hand") {
    const limits = await fetchShowcaseLimits(row.business_id);
    const picksLimit = limits.picksLimit ?? Infinity;
    const { count } = await supabase
      .from("review_showcase_items")
      .select("id", { count: "exact", head: true })
      .eq("showcase_id", showcaseId);
    if ((count ?? 0) >= picksLimit) {
      throw new Error(
        `Your ${limits.plan} plan allows ${limits.picksLimit === null ? "unlimited" : limits.picksLimit} hand-picked reviews. Upgrade to add more.`,
      );
    }
  }

  // sort_order = max + 1
  const { data: maxRow } = await supabase
    .from("review_showcase_items")
    .select("sort_order")
    .eq("showcase_id", showcaseId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextOrder = maxRow
    ? (maxRow as { sort_order: number }).sort_order + 1
    : 0;

  const { error } = await supabase.from("review_showcase_items").insert({
    showcase_id: showcaseId,
    review_id: reviewId,
    sort_order: nextOrder,
  });
  if (error) {
    if (error.code === "23505")
      throw new Error("This review is already in the showcase.");
    throw new Error(error.message);
  }
}

export async function removeShowcaseItem(
  userId: string,
  showcaseId: string,
  reviewId: string,
): Promise<void> {
  const supabase = makePublishableClient();
  const { data: sc } = await supabase
    .from("review_showcases")
    .select("business_id")
    .eq("id", showcaseId)
    .maybeSingle();
  if (!sc) return;
  await assertOwnsBusiness(
    supabase,
    userId,
    (sc as { business_id: string }).business_id,
  );
  const { error } = await supabase
    .from("review_showcase_items")
    .delete()
    .eq("showcase_id", showcaseId)
    .eq("review_id", reviewId);
  if (error) throw new Error(error.message);
}

export async function reorderShowcaseItems(
  userId: string,
  showcaseId: string,
  reviewIds: string[],
): Promise<void> {
  const supabase = makePublishableClient();
  const { data: sc } = await supabase
    .from("review_showcases")
    .select("business_id")
    .eq("id", showcaseId)
    .maybeSingle();
  if (!sc) return;
  await assertOwnsBusiness(
    supabase,
    userId,
    (sc as { business_id: string }).business_id,
  );
  for (let i = 0; i < reviewIds.length; i++) {
    await supabase
      .from("review_showcase_items")
      .update({ sort_order: i })
      .eq("showcase_id", showcaseId)
      .eq("review_id", reviewIds[i]);
  }
}

export async function fetchShowcaseStats(
  showcaseId: string,
): Promise<{ views: number; clicks: number }> {
  const supabase = makePublishableClient();
  const supaAny = supabase as unknown as {
    from: (t: string) => {
      select: (c: string) => {
        eq: (
          c: string,
          v: string,
        ) => {
          maybeSingle: () => Promise<{
            data: { views: number; clicks: number } | null;
          }>;
        };
      };
    };
  };
  const { data } = await supaAny
    .from("review_showcases")
    .select("views, clicks")
    .eq("id", showcaseId)
    .maybeSingle();
  return { views: data?.views ?? 0, clicks: data?.clicks ?? 0 };
}

/** Which showcases already contain a given review (for the "In showcase" badge). */
export async function reviewShowcaseMembership(
  userId: string,
  reviewId: string,
): Promise<{ showcase_id: string; showcase_name: string }[]> {
  const supabase = makePublishableClient();
  const { data: items } = await supabase
    .from("review_showcase_items")
    .select(
      "showcase_id, showcase:review_showcases!review_showcase_items_showcase_id_fkey(id, name, business_id)",
    )
    .eq("review_id", reviewId);
  const rows = (items ?? []) as unknown as Array<{
    showcase_id: string;
    showcase: { id: string; name: string; business_id: string } | null;
  }>;
  // Only showcases the user owns
  const owned = await fetchOwnerShowcases(userId);
  const ownedIds = new Set(owned.map((s) => s.id));
  return rows
    .filter((r) => r.showcase && ownedIds.has(r.showcase.id))
    .map((r) => ({
      showcase_id: r.showcase!.id,
      showcase_name: r.showcase!.name,
    }));
}

// ── Public payload for the embed ────────────────────────────
export interface ShowcasePublicPayload {
  id: string;
  business_name: string;
  business_slug: string;
  rating_avg: number | null;
  review_count: number;
  layout: string;
  theme: string;
  accent: string;
  selection_mode: string;
  show_replies: boolean;
  reviews: Array<{
    id: string;
    author_name: string;
    author_avatar_url: string | null;
    rating: number;
    title: string;
    body: string;
    photos: string[] | null;
    source: string;
    reply: string | null;
    reply_at: string | null;
    created_at: string;
    profile_url: string;
  }>;
}

export async function fetchPublicShowcase(
  showcaseId: string,
): Promise<ShowcasePublicPayload | null> {
  const supabase = makePublishableClient();
  const supa = supabase as unknown as {
    from: (t: string) => {
      select: (c: string) => {
        eq: (
          c: string,
          v: string,
        ) => {
          maybeSingle: () => Promise<{
            data: unknown;
            error: { message: string } | null;
          }>;
        };
      };
    };
  };
  const { data: sc, error } = await supa
    .from("review_showcases")
    .select(
      `${SHOWCASE_SELECT}, businesses!review_showcases_business_id_fkey(id, name, slug, rating, review_count)`,
    )
    .eq("id", showcaseId)
    .maybeSingle();
  if (error || !sc) return null;
  const row = sc as ShowcaseRow & {
    businesses: {
      id: string;
      name: string;
      slug: string;
      rating: number | null;
      review_count: number;
    } | null;
  };
  if (!row.businesses) return null;
  const biz = row.businesses;

  let reviews: ShowcasePublicPayload["reviews"] = [];
  if (row.selection_mode === "auto") {
    const { data: autoRows } = await supabase
      .from("reviews")
      .select(ITEM_REVIEW_SELECT)
      .eq("business_id", biz.id)
      .eq("status", "visible")
      .gte("rating", row.auto_min_stars)
      .order("created_at", { ascending: false })
      .limit(row.auto_count);
    const arr = (autoRows ?? []) as unknown as Array<Record<string, unknown>>;
    reviews = arr.map((r) => ({
      id: r.id as string,
      author_name: (r.author_name as string) || "Anonymous",
      author_avatar_url: (r.author_avatar_url as string | null) ?? null,
      rating: r.rating as number,
      title: (r.title as string) || "",
      body: (r.body as string) || "",
      photos: (r.photos as string[] | null) ?? null,
      source: (r.source as string) || "profile",
      reply: row.show_replies ? ((r.reply as string | null) ?? null) : null,
      reply_at: row.show_replies
        ? ((r.reply_at as string | null) ?? null)
        : null,
      created_at: r.created_at as string,
      profile_url: `https://heapspark.com/business/${biz.slug}#review-${r.id}`,
    }));
  } else {
    const items = await fetchShowcaseItems(showcaseId);
    reviews = items.map((it) => ({
      id: it.review.id,
      author_name: it.review.author_name || "Anonymous",
      author_avatar_url: it.review.author_avatar_url,
      rating: it.review.rating,
      title: it.review.title || "",
      body: it.review.body || "",
      photos: it.review.photos,
      source: it.review.source,
      reply: row.show_replies ? it.review.reply : null,
      reply_at: row.show_replies ? it.review.reply_at : null,
      created_at: it.review.created_at,
      profile_url: `https://heapspark.com/business/${biz.slug}#review-${it.review.id}`,
    }));
  }

  return {
    id: row.id,
    business_name: biz.name,
    business_slug: biz.slug,
    rating_avg: biz.rating,
    review_count: biz.review_count,
    layout: row.layout,
    theme: row.theme,
    accent: row.accent || "#fc6602",
    selection_mode: row.selection_mode,
    show_replies: row.show_replies,
    reviews,
  };
}

/** Log a view or click (once per visitor per day). Uses admin client to bypass RLS for anon visitors. */
export async function logShowcaseEvent(
  showcaseId: string,
  visitorId: string,
  kind: "view" | "click",
): Promise<void> {
  const admin = await adminClient();
  // Insert event (unique constraint dedupes per visitor/day/kind)
  const { error: insertErr } = await admin
    .from("showcase_events")
    .insert({ showcase_id: showcaseId, visitor_id: visitorId, kind });
  // 23505 = duplicate (already counted today), ignore
  if (insertErr && insertErr.code !== "23505") {
    console.error("[showcase] logShowcaseEvent", insertErr.message);
    return;
  }
  if (!insertErr) {
    const col = kind === "view" ? "views" : "clicks";
    // Read current then increment (admin client) — cast to bypass stale generated types
    const adminAny = admin as unknown as {
      from: (t: string) => {
        select: (c: string) => {
          eq: (
            c: string,
            v: string,
          ) => {
            maybeSingle: () => Promise<{ data: Record<string, number> | null }>;
          };
        };
        update: (patch: Record<string, unknown>) => {
          eq: (c: string, v: string) => Promise<unknown>;
        };
      };
    };
    const { data } = await adminAny
      .from("review_showcases")
      .select(col)
      .eq("id", showcaseId)
      .maybeSingle();
    const current = data?.[col] ?? 0;
    await adminAny
      .from("review_showcases")
      .update({ [col]: current + 1 })
      .eq("id", showcaseId);
  }
}
