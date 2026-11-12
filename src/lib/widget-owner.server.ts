/**
 * Phase 4 widget owner config + feedback board helpers (server-only).
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { ALL_TABS, type WidgetTab } from "./widget-public.server";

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

export interface WidgetSettingsRow {
  id: string;
  business_id: string;
  public_key: string;
  enabled: boolean;
  position: string;
  accent: string | null;
  label: string;
  button_style: string;
  icon: string;
  tabs: WidgetTab[];
  show_branding: boolean;
  allowed_domains: string[];
  created_at: string;
  updated_at: string;
}

const SETTINGS_SELECT =
  "id, business_id, public_key, enabled, position, accent, label, button_style, icon, tabs, show_branding, allowed_domains, created_at, updated_at";

async function verifyOwnership(
  ownerId: string,
  businessId: string,
): Promise<void> {
  const db = await adminClient();
  const { data: bus } = await db
    .from("businesses")
    .select("id, owner_id, name, slug")
    .eq("id", businessId)
    .maybeSingle();
  if (!bus || (bus as unknown as { owner_id: string }).owner_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this business.");
  }
}

export async function fetchOwnerWidgetSettings(
  ownerId: string,
  businessId: string,
): Promise<WidgetSettingsRow | null> {
  await verifyOwnership(ownerId, businessId);
  const db = await adminClient();
  const { data: ws } = await db
    .from("widget_settings")
    .select(SETTINGS_SELECT)
    .eq("business_id", businessId)
    .maybeSingle();
  return (ws as unknown as WidgetSettingsRow) ?? null;
}

export interface WidgetConfigUpdate {
  enabled?: boolean;
  position?: string;
  accent?: string | null;
  label?: string;
  button_style?: string;
  icon?: string;
  tabs?: WidgetTab[];
  show_branding?: boolean;
  allowed_domains?: string[];
}

export async function updateOwnerWidgetSettings(
  ownerId: string,
  businessId: string,
  patch: WidgetConfigUpdate,
): Promise<WidgetSettingsRow> {
  await verifyOwnership(ownerId, businessId);
  const { canUse, limit } = await import("./features.server");
  const widgetTabsLimit = await limit(businessId, "widget_tabs");
  const widgetDomainsLimit = await limit(businessId, "widget_domains");
  const brandingRemovable = await canUse(
    businessId,
    "widget_branding_removable",
  );

  const update: {
    updated_at: string;
    enabled?: boolean;
    position?: string;
    accent?: string | null;
    label?: string;
    button_style?: string;
    icon?: string;
    tabs?: WidgetTab[];
    show_branding?: boolean;
    allowed_domains?: string[];
  } = {
    updated_at: new Date().toISOString(),
  };
  if (patch.enabled !== undefined) update.enabled = patch.enabled;
  if (patch.position !== undefined) update.position = patch.position;
  if (patch.accent !== undefined) update.accent = patch.accent || null;
  if (patch.label !== undefined) update.label = patch.label.slice(0, 40);
  if (patch.button_style !== undefined) {
    update.button_style = ["pill", "round"].includes(patch.button_style)
      ? patch.button_style
      : "pill";
  }
  if (patch.icon !== undefined) {
    update.icon = ["chat", "message", "star", "feedback"].includes(patch.icon)
      ? patch.icon
      : "chat";
  }
  if (patch.tabs !== undefined) {
    const ordered = ALL_TABS.filter((t) => patch.tabs!.includes(t));
    // null = unlimited → keep all; 0 = none (shouldn't happen now); N = first N
    update.tabs =
      widgetTabsLimit === null
        ? ordered
        : widgetTabsLimit > 0
          ? ordered.slice(0, widgetTabsLimit)
          : ordered;
  }
  if (patch.show_branding !== undefined) {
    update.show_branding = brandingRemovable ? patch.show_branding : true;
  }
  if (patch.allowed_domains !== undefined) {
    // null = unlimited; N = first N
    const domLim = widgetDomainsLimit ?? Infinity;
    const cleaned = patch.allowed_domains
      .map((d) =>
        d
          .replace(/^https?:\/\//, "")
          .replace(/\/$/, "")
          .toLowerCase(),
      )
      .filter(Boolean);
    update.allowed_domains =
      domLim === Infinity ? cleaned : cleaned.slice(0, domLim);
  }

  const db = await adminClient();
  const { data, error } = await db
    .from("widget_settings")
    .update(update)
    .eq("business_id", businessId)
    .select(SETTINGS_SELECT)
    .single();
  if (error)
    throw new Error(`Failed to update widget settings: ${error.message}`);
  return data as unknown as WidgetSettingsRow;
}

// ── Feedback board (owner) ──────────────────────────────────────────────────

export interface FeedbackBoardItem {
  id: string;
  business_id: string;
  type: string;
  title: string;
  body: string | null;
  page_url: string | null;
  screenshot_url: string | null;
  user_id: string | null;
  email: string | null;
  author_name: string | null;
  author_email?: string | null;
  status: string;
  vote_count: number;
  created_at: string;
  updated_at: string;
  comments: {
    id: string;
    user_id: string | null;
    author_name: string | null;
    body: string;
    created_at: string;
  }[];
}

const ITEM_SELECT =
  "id, business_id, type, title, body, page_url, screenshot_url, user_id, email, author_name, status, vote_count, created_at, updated_at";

export async function fetchOwnerFeedback(
  ownerId: string,
  businessId: string,
): Promise<FeedbackBoardItem[]> {
  await verifyOwnership(ownerId, businessId);
  const db = await adminClient();
  const { data: items, error } = await db
    .from("feedback_items")
    .select(ITEM_SELECT)
    .eq("business_id", businessId)
    .neq("type", "roadmap_feature")
    .order("created_at", { ascending: false });
  if (error || !items) return [];

  const itemRows = items as unknown as Omit<FeedbackBoardItem, "comments">[];
  if (itemRows.length === 0) return [];

  const ids = itemRows.map((i) => i.id);
  const { data: comments } = await db
    .from("feedback_comments")
    .select("id, feedback_item_id, user_id, author_name, body, created_at")
    .in("feedback_item_id", ids)
    .order("created_at", { ascending: true });
  const commentRows = (comments ?? []) as unknown as {
    id: string;
    feedback_item_id: string;
    user_id: string | null;
    author_name: string | null;
    body: string;
    created_at: string;
  }[];

  const userIds = Array.from(
    new Set(
      itemRows
        .map((i) => i.user_id)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  );

  const profMap = new Map<
    string,
    { full_name: string | null; phone: string | null }
  >();
  if (userIds.length > 0) {
    const { data: profs } = await db
      .from("profiles")
      .select("id, full_name, phone")
      .in("id", userIds);
    for (const p of profs ?? []) {
      const row = p as unknown as {
        id: string;
        full_name: string | null;
        phone: string | null;
      };
      profMap.set(row.id, { full_name: row.full_name, phone: row.phone });
    }
  }

  const byItem = new Map<string, FeedbackBoardItem["comments"]>();
  for (const c of commentRows) {
    const arr = byItem.get(c.feedback_item_id) ?? [];
    arr.push({
      id: c.id,
      user_id: c.user_id,
      author_name: c.author_name,
      body: c.body,
      created_at: c.created_at,
    });
    byItem.set(c.feedback_item_id, arr);
  }

  return itemRows.map((i) => {
    const prof = i.user_id ? profMap.get(i.user_id) : undefined;
    const authorName =
      prof?.full_name ||
      i.author_name ||
      (i.email ? i.email.split("@")[0] : null) ||
      (i.user_id ? "Registered User" : "Guest");
    return {
      ...i,
      author_name: authorName,
      author_email: i.email || null,
      comments: byItem.get(i.id) ?? [],
    };
  });
}

export async function updateFeedbackStatus(
  ownerId: string,
  feedbackId: string,
  status: string,
): Promise<{ ok: boolean }> {
  if (!["new", "planned", "in_progress", "done", "declined"].includes(status)) {
    throw new Error("Invalid status.");
  }
  const db = await adminClient();
  const { data: item } = await db
    .from("feedback_items")
    .select("id, business_id")
    .eq("id", feedbackId)
    .maybeSingle();
  if (!item) throw new Error("Feedback not found.");
  const businessId = (item as unknown as { business_id: string }).business_id;
  await verifyOwnership(ownerId, businessId);
  const { error } = await db
    .from("feedback_items")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", feedbackId);
  if (error) throw new Error(`Failed to update status: ${error.message}`);
  return { ok: true };
}

export async function addOwnerFeedbackComment(
  ownerId: string,
  feedbackId: string,
  body: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: item } = await db
    .from("feedback_items")
    .select("id, business_id")
    .eq("id", feedbackId)
    .maybeSingle();
  if (!item) throw new Error("Feedback not found.");
  const businessId = (item as unknown as { business_id: string }).business_id;
  const { data: bus } = await db
    .from("businesses")
    .select("owner_id, name")
    .eq("id", businessId)
    .maybeSingle();
  if (!bus || (bus as unknown as { owner_id: string }).owner_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this business.");
  }
  const { error } = await db.from("feedback_comments").insert({
    feedback_item_id: feedbackId,
    user_id: ownerId,
    author_name: (bus as unknown as { name: string }).name + " (Business)",
    body: body.trim().slice(0, 2000),
  });
  if (error) throw new Error(`Failed to add comment: ${error.message}`);
  return { ok: true };
}

// ── My feedback (customer) ──────────────────────────────────────────────────

export interface MyFeedbackItem {
  id: string;
  business_id: string;
  business_name: string;
  business_slug: string;
  type: string;
  title: string;
  body: string | null;
  status: string;
  vote_count: number;
  created_at: string;
  comments: {
    id: string;
    author_name: string | null;
    body: string;
    created_at: string;
  }[];
}

export async function fetchMyFeedback(
  userId: string,
): Promise<MyFeedbackItem[]> {
  const db = await adminClient();
  const { data: items, error } = await db
    .from("feedback_items")
    .select(
      "id, business_id, type, title, body, status, vote_count, created_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !items) return [];
  const itemRows = items as unknown as {
    id: string;
    business_id: string;
    type: string;
    title: string;
    body: string | null;
    status: string;
    vote_count: number;
    created_at: string;
  }[];
  if (itemRows.length === 0) return [];

  const businessIds = [...new Set(itemRows.map((i) => i.business_id))];
  const { data: businesses } = await db
    .from("businesses")
    .select("id, name, slug")
    .in("id", businessIds);
  const busMap = new Map(
    (businesses ?? []).map((b) => [
      (b as unknown as { id: string }).id,
      {
        name: (b as unknown as { name: string }).name,
        slug: (b as unknown as { slug: string }).slug,
      },
    ]),
  );

  const ids = itemRows.map((i) => i.id);
  const { data: comments } = await db
    .from("feedback_comments")
    .select("id, feedback_item_id, author_name, body, created_at")
    .in("feedback_item_id", ids)
    .order("created_at", { ascending: true });
  const commentRows = (comments ?? []) as unknown as {
    id: string;
    feedback_item_id: string;
    author_name: string | null;
    body: string;
    created_at: string;
  }[];
  const byItem = new Map<string, MyFeedbackItem["comments"]>();
  for (const c of commentRows) {
    const arr = byItem.get(c.feedback_item_id) ?? [];
    arr.push({
      id: c.id,
      author_name: c.author_name,
      body: c.body,
      created_at: c.created_at,
    });
    byItem.set(c.feedback_item_id, arr);
  }

  return itemRows.map((i) => {
    const b = busMap.get(i.business_id);
    return {
      id: i.id,
      business_id: i.business_id,
      business_name: b?.name ?? "",
      business_slug: b?.slug ?? "",
      type: i.type,
      title: i.title,
      body: i.body,
      status: i.status,
      vote_count: i.vote_count,
      created_at: i.created_at,
      comments: byItem.get(i.id) ?? [],
    };
  });
}

// ── Public roadmap + voting ─────────────────────────────────────────────────

export interface RoadmapItem {
  id: string;
  title: string;
  body: string | null;
  type: string;
  status: string;
  vote_count: number;
  created_at: string;
  comments: {
    id: string;
    author_name: string | null;
    body: string;
    created_at: string;
  }[];
  voted?: boolean;
}

export async function fetchRoadmap(
  businessId: string,
  userId?: string,
): Promise<{
  business_name: string;
  business_slug: string;
  items: RoadmapItem[];
}> {
  const supabase = makePublishableClient();
  const { data: bus } = await supabase
    .from("businesses")
    .select("id, name, slug, status")
    .eq("id", businessId)
    .maybeSingle();
  if (!bus) throw new Error("Business not found.");
  const b = bus as unknown as {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
  if (b.status !== "active") throw new Error("Business not found.");

  const { data: items } = await supabase
    .from("feedback_items")
    .select("id, title, body, type, status, vote_count, created_at")
    .eq("business_id", businessId)
    .in("status", ["planned", "in_progress", "done"])
    .order("vote_count", { ascending: false });
  const itemRows = (items ?? []) as unknown as Omit<
    RoadmapItem,
    "comments" | "voted"
  >[];

  const ids = itemRows.map((i) => i.id);
  let voteSet = new Set<string>();
  if (userId && ids.length > 0) {
    const db = await adminClient();
    const { data: votes } = await db
      .from("feedback_votes")
      .select("feedback_item_id")
      .eq("user_id", userId)
      .in("feedback_item_id", ids);
    voteSet = new Set(
      (votes ?? []).map(
        (v) => (v as unknown as { feedback_item_id: string }).feedback_item_id,
      ),
    );
  }

  let byItem = new Map<string, RoadmapItem["comments"]>();
  if (ids.length > 0) {
    const { data: comments } = await supabase
      .from("feedback_comments")
      .select("id, feedback_item_id, author_name, body, created_at")
      .in("feedback_item_id", ids)
      .order("created_at", { ascending: true });
    const commentRows = (comments ?? []) as unknown as {
      id: string;
      feedback_item_id: string;
      author_name: string | null;
      body: string;
      created_at: string;
    }[];
    byItem = new Map();
    for (const c of commentRows) {
      const arr = byItem.get(c.feedback_item_id) ?? [];
      arr.push({
        id: c.id,
        author_name: c.author_name,
        body: c.body,
        created_at: c.created_at,
      });
      byItem.set(c.feedback_item_id, arr);
    }
  }

  return {
    business_name: b.name,
    business_slug: b.slug,
    items: itemRows.map((i) => ({
      ...i,
      comments: byItem.get(i.id) ?? [],
      voted: voteSet.has(i.id),
    })),
  };
}

export async function toggleVote(
  userId: string,
  feedbackId: string,
): Promise<{ ok: boolean; voted: boolean; vote_count: number }> {
  const db = await adminClient();
  const { data: existing } = await db
    .from("feedback_votes")
    .select("id")
    .eq("feedback_item_id", feedbackId)
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) {
    const { error } = await db
      .from("feedback_votes")
      .delete()
      .eq("feedback_item_id", feedbackId)
      .eq("user_id", userId);
    if (error) throw new Error(`Failed to remove vote: ${error.message}`);
    const { data: item } = await db
      .from("feedback_items")
      .select("vote_count")
      .eq("id", feedbackId)
      .maybeSingle();
    return {
      ok: true,
      voted: false,
      vote_count:
        (item as unknown as { vote_count: number } | null)?.vote_count ?? 0,
    };
  }
  const { error } = await db
    .from("feedback_votes")
    .insert({ feedback_item_id: feedbackId, user_id: userId });
  if (error) {
    if (error.code === "23505") {
      return { ok: true, voted: true, vote_count: 0 };
    }
    throw new Error(`Failed to vote: ${error.message}`);
  }
  const { data: item } = await db
    .from("feedback_items")
    .select("vote_count")
    .eq("id", feedbackId)
    .maybeSingle();
  return {
    ok: true,
    voted: true,
    vote_count:
      (item as unknown as { vote_count: number } | null)?.vote_count ?? 0,
  };
}

export async function addRoadmapComment(
  userId: string,
  feedbackId: string,
  body: string,
  authorName: string,
): Promise<{ ok: boolean }> {
  const supabase = makePublishableClient();
  const { data: item } = await supabase
    .from("feedback_items")
    .select("id, status")
    .eq("id", feedbackId)
    .maybeSingle();
  if (!item) throw new Error("Feedback not found.");
  if (
    !["planned", "in_progress", "done"].includes(
      (item as unknown as { status: string }).status,
    )
  ) {
    throw new Error("Comments are only open on public roadmap items.");
  }
  const { error } = await supabase.from("feedback_comments").insert({
    feedback_item_id: feedbackId,
    user_id: userId,
    author_name: authorName,
    body: body.trim().slice(0, 2000),
  });
  if (error) throw new Error(`Failed to add comment: ${error.message}`);
  return { ok: true };
}

// ── Embed status (owner) ─────────────────────────────────────────────────────

export interface WidgetEmbedStatus {
  snippet_ready: boolean;
  config_reachable: boolean;
  has_submissions: boolean;
  submissions_count: number;
  last_submission_at: string | null;
}

export async function fetchWidgetEmbedStatus(
  ownerId: string,
  businessId: string,
): Promise<WidgetEmbedStatus> {
  await verifyOwnership(ownerId, businessId);
  const db = await adminClient();
  const { data: ws } = await db
    .from("widget_settings")
    .select("public_key, enabled")
    .eq("business_id", businessId)
    .maybeSingle();
  const row = ws as unknown as {
    public_key: string;
    enabled: boolean;
  } | null;

  const snippet_ready = !!(row && row.public_key && row.enabled);
  let config_reachable = false;
  if (row && row.public_key) {
    // Verify the public config endpoint returns a valid config for this key.
    const { fetchWidgetConfig } = await import("./widget-public.server");
    try {
      const cfg = await fetchWidgetConfig(row.public_key);
      config_reachable = !!cfg;
    } catch {
      config_reachable = false;
    }
  }

  const { count } = await db
    .from("widget_submissions")
    .select("id", { count: "exact", head: true })
    .eq("public_key", row?.public_key ?? "");
  const submissions_count = count ?? 0;

  let last_submission_at: string | null = null;
  if (submissions_count > 0 && row?.public_key) {
    const { data: last } = await db
      .from("widget_submissions")
      .select("created_at")
      .eq("public_key", row.public_key)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    last_submission_at =
      (last as unknown as { created_at: string } | null)?.created_at ?? null;
  }

  return {
    snippet_ready,
    config_reachable,
    has_submissions: submissions_count > 0,
    submissions_count,
    last_submission_at,
  };
}
