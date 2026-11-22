/**
 * Phase 7 Launchpad — read helpers (publishable + admin clients).
 * Public listing reads (ranked by upvotes, tab-filtered), single launch,
 * comments, owner launches, my upvotes, and launches linked to a business.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { slugify, mauritiusDayWindow } from "./launch.shared";
import type {
  LaunchRow,
  PublicLaunch,
  LaunchCommentRow,
  OwnerLaunch,
  LaunchTab,
} from "./launch.types";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function adminClient(): Promise<SupabaseClient<any>> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient<any>;
}

export const LAUNCH_SELECT =
  "id, name, tagline, description, url, logo, images, launch_date, business_id, maker_user_id, upvote_count, contact_email, contact_whatsapp, status, payment_id, slug, created_at, updated_at";

/** A launch is "live" if status=live OR (status=scheduled and launch_date <= today Mauritius). */
export function isLaunchLive(row: {
  status: string;
  launch_date: string;
}): boolean {
  if (row.status === "live") return true;
  if (row.status === "scheduled") {
    const today = new Date();
    const muOffset = 4 * 60 * 60 * 1000;
    const muNow = new Date(today.getTime() + muOffset);
    const muToday = Date.UTC(
      muNow.getUTCFullYear(),
      muNow.getUTCMonth(),
      muNow.getUTCDate(),
    );
    return new Date(row.launch_date).getTime() <= muToday;
  }
  return false;
}

/** Archived if live and older than 7 days from launch_date. */
export function isLaunchArchived(row: {
  status: string;
  launch_date: string;
}): boolean {
  if (row.status === "archived") return true;
  if (isLaunchLive(row)) {
    const age = Date.now() - new Date(row.launch_date).getTime();
    return age > 7 * 24 * 60 * 60 * 1000;
  }
  return false;
}

/** Compute effective status: scheduled → live → archived on read (no scheduler). */
export function effectiveStatus(row: {
  status: string;
  launch_date: string;
}): string {
  if (row.status === "archived") return "archived";
  if (isLaunchArchived(row)) return "archived";
  if (isLaunchLive(row)) return "live";
  return row.status;
}

async function attachMeta(
  launches: LaunchRow[],
  viewerUserId?: string,
): Promise<PublicLaunch[]> {
  if (launches.length === 0) return [];
  const supabase = makePublishableClient();

  const makerIds = [...new Set(launches.map((l) => l.maker_user_id))];
  const bizIds = [
    ...new Set(launches.map((l) => l.business_id).filter(Boolean) as string[]),
  ];

  const [profilesRes, bizRes, upvotesRes] = await Promise.all([
    supabase.from("profiles").select("id, full_name").in("id", makerIds),
    bizIds.length
      ? supabase.from("businesses").select("id, name, slug").in("id", bizIds)
      : Promise.resolve({ data: [], error: null }),
    viewerUserId
      ? supabase
          .from("upvotes")
          .select("launch_id")
          .eq("user_id", viewerUserId)
          .in(
            "launch_id",
            launches.map((l) => l.id),
          )
      : Promise.resolve({ data: [], error: null }),
  ]);

  const nameMap = new Map(
    (profilesRes.data ?? []).map(
      (p: { id: string; full_name: string | null }) => [p.id, p.full_name],
    ),
  );
  const bizMap = new Map(
    (bizRes.data ?? []).map((b: { id: string; name: string; slug: string }) => [
      b.id,
      b,
    ]),
  );
  const upvotedSet = new Set(
    (upvotesRes.data ?? []).map((u: { launch_id: string }) => u.launch_id),
  );

  return launches.map((l) => ({
    ...l,
    status: effectiveStatus(l) as LaunchRow["status"],
    maker_name: nameMap.get(l.maker_user_id) ?? null,
    business_name: l.business_id
      ? (bizMap.get(l.business_id)?.name ?? null)
      : null,
    business_slug: l.business_id
      ? (bizMap.get(l.business_id)?.slug ?? null)
      : null,
    has_upvoted: upvotedSet.has(l.id),
    is_live: isLaunchLive(l),
  }));
}

/** Public launches ranked by upvotes, filtered by tab. */
export async function fetchPublicLaunches(
  tab: LaunchTab,
  viewerUserId?: string,
): Promise<PublicLaunch[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("launches")
    .select(LAUNCH_SELECT)
    .in("status", ["scheduled", "live", "archived"])
    .order("upvote_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200);
  if (error || !data) return [];

  let rows = data as unknown as LaunchRow[];
  // Apply effective status (scheduled → live → archived).
  rows = rows.map((r) => ({
    ...r,
    status: effectiveStatus(r) as LaunchRow["status"],
  }));

  if (tab !== "all") {
    const win = mauritiusDayWindow(tab);
    rows = rows.filter(
      (r) =>
        r.status === "live" &&
        new Date(r.launch_date).getTime() >= win.start &&
        new Date(r.launch_date).getTime() < win.end,
    );
  }

  const withMeta = await attachMeta(rows, viewerUserId);
  // Re-sort by upvotes desc after filtering.
  withMeta.sort((a, b) => b.upvote_count - a.upvote_count);
  return withMeta;
}

/** Single launch by slug (public). */
export async function fetchLaunchBySlug(
  slug: string,
  viewerUserId?: string,
): Promise<PublicLaunch | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("launches")
    .select(LAUNCH_SELECT)
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as unknown as LaunchRow;
  // Makers can view their own non-public launches.
  if (
    !["scheduled", "live", "archived"].includes(row.status) &&
    row.maker_user_id !== viewerUserId
  ) {
    return null;
  }
  const [withMeta] = await attachMeta([row], viewerUserId);
  return withMeta ?? null;
}

/** Comments for a launch (public). */
export async function fetchLaunchComments(
  launchId: string,
): Promise<LaunchCommentRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("launch_comments")
    .select("id, launch_id, user_id, author_name, body, created_at, updated_at")
    .eq("launch_id", launchId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data as unknown as LaunchCommentRow[];
}

// ── Owner reads (admin client) ──────────────────────────────────

export async function fetchOwnerLaunches(
  ownerId: string,
): Promise<OwnerLaunch[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("launches")
    .select(LAUNCH_SELECT)
    .eq("maker_user_id", ownerId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  const rows = data as unknown as LaunchRow[];
  if (rows.length === 0) return [];

  const bizIds = [
    ...new Set(rows.map((l) => l.business_id).filter(Boolean) as string[]),
  ];
  let bizMap = new Map<string, { name: string; slug: string }>();
  if (bizIds.length) {
    const { data: biz } = await db
      .from("businesses")
      .select("id, name, slug")
      .in("id", bizIds);
    bizMap = new Map(
      (biz ?? []).map((b: { id: string; name: string; slug: string }) => [
        b.id,
        { name: b.name, slug: b.slug },
      ]),
    );
  }
  return rows.map((l) => ({
    ...l,
    status: effectiveStatus(l) as LaunchRow["status"],
    business_name: l.business_id
      ? (bizMap.get(l.business_id)?.name ?? null)
      : null,
    business_slug: l.business_id
      ? (bizMap.get(l.business_id)?.slug ?? null)
      : null,
  }));
}

/** Launches the user has upvoted (admin client — needs to read upvotes table). */
export async function fetchMyUpvotedLaunches(
  userId: string,
): Promise<PublicLaunch[]> {
  const db = await adminClient();
  const { data: upvotes, error: uErr } = await db
    .from("upvotes")
    .select("launch_id")
    .eq("user_id", userId);
  if (uErr || !upvotes || upvotes.length === 0) return [];
  const ids = (upvotes as { launch_id: string }[]).map((u) => u.launch_id);
  const { data: launches } = await db
    .from("launches")
    .select(LAUNCH_SELECT)
    .in("id", ids)
    .in("status", ["scheduled", "live", "archived"]);
  const rows = (launches ?? []) as unknown as LaunchRow[];
  const withMeta = await attachMeta(rows, userId);
  return withMeta;
}

/** Launches linked to a business (for the business profile badge + block). */
export async function fetchLaunchesForBusiness(
  businessId: string,
): Promise<PublicLaunch[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("launches")
    .select(LAUNCH_SELECT)
    .eq("business_id", businessId)
    .in("status", ["scheduled", "live", "archived"])
    .order("launch_date", { ascending: false })
    .limit(5);
  if (error || !data) return [];
  const rows = data as unknown as LaunchRow[];
  return attachMeta(rows);
}

/** All launches for admin moderation. */
export async function fetchAllLaunchesForAdmin(): Promise<
  (LaunchRow & {
    maker_name: string | null;
    business_name: string | null;
  })[]
> {
  const db = await adminClient();
  const { data, error } = await db
    .from("launches")
    .select(LAUNCH_SELECT)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  const rows = data as unknown as LaunchRow[];
  if (rows.length === 0) return [];

  const makerIds = [...new Set(rows.map((l) => l.maker_user_id))];
  const bizIds = [
    ...new Set(rows.map((l) => l.business_id).filter(Boolean) as string[]),
  ];
  const [profilesRes, bizRes] = await Promise.all([
    db.from("profiles").select("id, full_name").in("id", makerIds),
    bizIds.length
      ? db.from("businesses").select("id, name").in("id", bizIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const nameMap = new Map(
    (profilesRes.data ?? []).map(
      (p: { id: string; full_name: string | null }) => [p.id, p.full_name],
    ),
  );
  const bizMap = new Map(
    (bizRes.data ?? []).map((b: { id: string; name: string }) => [
      b.id,
      b.name,
    ]),
  );
  return rows.map((l) => ({
    ...l,
    maker_name: nameMap.get(l.maker_user_id) ?? null,
    business_name: l.business_id ? (bizMap.get(l.business_id) ?? null) : null,
  }));
}

export { slugify, adminClient };
