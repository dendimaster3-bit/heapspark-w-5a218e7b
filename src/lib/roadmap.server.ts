import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export interface RoadmapItem {
  id: string;
  title: string;
  body: string | null;
  type: string;
  status: "planned" | "in_progress" | "done" | string;
  vote_count: number;
  target_date?: string | null;
  created_at: string;
  comments: {
    id: string;
    author_name: string | null;
    body: string;
    created_at: string;
  }[];
  voted?: boolean;
}

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase env vars.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface RoadmapData {
  business_id: string;
  business_name: string;
  business_slug: string;
  is_owner: boolean;
  items: RoadmapItem[];
}

export async function fetchRoadmap(
  businessIdentifier: string,
  userId?: string,
): Promise<RoadmapData | null> {
  const supabase = makePublishableClient();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      businessIdentifier,
    );

  let busQuery = supabase
    .from("businesses")
    .select("id, name, slug, status, owner_id");

  if (isUuid) {
    busQuery = busQuery.eq("id", businessIdentifier);
  } else {
    busQuery = busQuery.eq("slug", businessIdentifier);
  }

  const { data: bus } = await busQuery.maybeSingle();
  if (!bus) return null;
  const b = bus as unknown as {
    id: string;
    name: string;
    slug: string;
    status: string;
    owner_id: string;
  };
  if (b.status !== "active") return null;

  const businessId = b.id;
  const is_owner = !!userId && userId === b.owner_id;

  const { data: items } = await supabase
    .from("feedback_items")
    .select(
      "id, title, body, type, status, vote_count, target_date, created_at",
    )
    .eq("business_id", businessId)
    .eq("type", "roadmap_feature")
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
    business_id: b.id,
    business_name: b.name,
    business_slug: b.slug,
    is_owner,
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
    await db
      .from("feedback_votes")
      .delete()
      .eq("feedback_item_id", feedbackId)
      .eq("user_id", userId);

    const { data: countRes } = await db
      .from("feedback_votes")
      .select("id", { count: "exact", head: true })
      .eq("feedback_item_id", feedbackId);
    const newCount = countRes !== null ? (countRes as unknown as number) : 0;

    await db
      .from("feedback_items")
      .update({ vote_count: Math.max(0, newCount) })
      .eq("id", feedbackId);

    return { ok: true, voted: false, vote_count: Math.max(0, newCount) };
  }

  await db.from("feedback_votes").insert({
    feedback_item_id: feedbackId,
    user_id: userId,
  });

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

export async function createRoadmapFeature(
  userId: string,
  businessIdentifier: string,
  title: string,
  body?: string,
  status: "planned" | "in_progress" | "done" = "planned",
  targetDate?: string,
): Promise<{ ok: boolean; id: string }> {
  const supabase = makePublishableClient();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      businessIdentifier,
    );

  let busQuery = supabase.from("businesses").select("id, owner_id, status");
  if (isUuid) {
    busQuery = busQuery.eq("id", businessIdentifier);
  } else {
    busQuery = busQuery.eq("slug", businessIdentifier);
  }

  const { data: bus } = await busQuery.maybeSingle();
  if (!bus) throw new Error("Business not found.");
  const b = bus as unknown as { id: string; owner_id: string; status: string };

  if (b.owner_id !== userId) {
    throw new Error("Only the business owner can add features to the roadmap.");
  }

  const db = await adminClient();
  const { data: inserted, error } = await db
    .from("feedback_items")
    .insert({
      business_id: b.id,
      user_id: userId,
      type: "roadmap_feature",
      title: title.trim(),
      body: body?.trim() || null,
      status: status,
      target_date: targetDate?.trim() || null,
      vote_count: 0,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    throw new Error(`Failed to create feature: ${error?.message || "Unknown"}`);
  }

  return { ok: true, id: (inserted as { id: string }).id };
}

export async function setRoadmapItemStatus(
  userId: string,
  feedbackId: string,
  status: "planned" | "in_progress" | "done",
  targetDate?: string | null,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: item } = await db
    .from("feedback_items")
    .select("id, business_id")
    .eq("id", feedbackId)
    .maybeSingle();

  if (!item) throw new Error("Feature not found.");
  const f = item as unknown as { id: string; business_id: string };

  const { data: bus } = await db
    .from("businesses")
    .select("owner_id")
    .eq("id", f.business_id)
    .maybeSingle();

  if (!bus || (bus as unknown as { owner_id: string }).owner_id !== userId) {
    throw new Error(
      "Only the business owner can update feature status on the roadmap.",
    );
  }

  const patch: {
    status: string;
    updated_at: string;
    target_date?: string | null;
  } = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (targetDate !== undefined) {
    patch.target_date = targetDate ? targetDate.trim() : null;
  }

  await db.from("feedback_items").update(patch).eq("id", feedbackId);

  return { ok: true };
}

export async function deleteRoadmapFeature(
  userId: string,
  feedbackId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: item } = await db
    .from("feedback_items")
    .select("id, business_id")
    .eq("id", feedbackId)
    .maybeSingle();

  if (!item) throw new Error("Feature not found.");
  const f = item as unknown as { id: string; business_id: string };

  const { data: bus } = await db
    .from("businesses")
    .select("owner_id")
    .eq("id", f.business_id)
    .maybeSingle();

  if (!bus || (bus as unknown as { owner_id: string }).owner_id !== userId) {
    throw new Error("Only the business owner can delete this feature.");
  }

  // Delete comments & votes first, then the item
  await db
    .from("feedback_comments")
    .delete()
    .eq("feedback_item_id", feedbackId);
  await db.from("feedback_votes").delete().eq("feedback_item_id", feedbackId);
  await db.from("feedback_items").delete().eq("id", feedbackId);

  return { ok: true };
}
