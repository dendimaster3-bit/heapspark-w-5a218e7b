/**
 * Phase 4 Feedback Widget — server function wrappers (thin).
 * Owner config, feedback board, my feedback, roadmap, voting.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  fetchOwnerWidgetSettings,
  updateOwnerWidgetSettings,
  fetchOwnerFeedback,
  updateFeedbackStatus,
  addOwnerFeedbackComment,
  fetchMyFeedback,
  fetchWidgetEmbedStatus,
  type WidgetSettingsRow,
  type FeedbackBoardItem,
  type MyFeedbackItem,
  type WidgetConfigUpdate,
  type WidgetEmbedStatus,
} from "./widget-owner.server";
import {
  fetchRoadmap,
  toggleVote,
  addRoadmapComment,
  createRoadmapFeature,
  setRoadmapItemStatus,
  deleteRoadmapFeature,
  type RoadmapItem,
} from "./roadmap.server";
import { submitFeedbackByBusinessId } from "./widget-public.server";

export type {
  WidgetSettingsRow,
  FeedbackBoardItem,
  MyFeedbackItem,
  RoadmapItem,
  WidgetConfigUpdate,
  WidgetEmbedStatus,
};

// ── Owner widget config ─────────────────────────────────────────────────────
const businessIdSchema = z.object({ business_id: z.string().uuid() });

export const getOwnerWidgetSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => businessIdSchema.parse(d))
  .handler(async ({ context, data }) =>
    fetchOwnerWidgetSettings(context.userId, data.business_id),
  );

const updateWidgetSchema = z.object({
  business_id: z.string().uuid(),
  enabled: z.boolean().optional(),
  position: z
    .enum(["bottom-right", "bottom-left", "top-right", "top-left"])
    .optional(),
  accent: z.string().nullable().optional(),
  label: z.string().max(40).optional(),
  button_style: z.enum(["pill", "round"]).optional(),
  icon: z.enum(["chat", "message", "star", "feedback"]).optional(),
  tabs: z
    .array(
      z.enum([
        "report_issue",
        "request_feature",
        "share_feedback",
        "leave_review",
      ]),
    )
    .optional(),
  show_branding: z.boolean().optional(),
  allowed_domains: z.array(z.string().max(200)).optional(),
});

export const saveOwnerWidgetSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => updateWidgetSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { business_id, ...patch } = data;
    return updateOwnerWidgetSettings(context.userId, business_id, patch);
  });

// ── Feedback board (owner) ──────────────────────────────────────────────────
export const getOwnerFeedback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => businessIdSchema.parse(d))
  .handler(async ({ context, data }) =>
    fetchOwnerFeedback(context.userId, data.business_id),
  );

const statusSchema = z.object({
  feedback_id: z.string().uuid(),
  status: z.enum(["new", "planned", "in_progress", "done", "declined"]),
});

export const setFeedbackStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => statusSchema.parse(d))
  .handler(async ({ context, data }) =>
    updateFeedbackStatus(context.userId, data.feedback_id, data.status),
  );

const commentSchema = z.object({
  feedback_id: z.string().uuid(),
  body: z.string().min(1).max(2000),
});

export const postOwnerFeedbackComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => commentSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { addOwnerFeedbackCommentAndNotify } =
      await import("./feedback-reply-notify.server");
    return addOwnerFeedbackCommentAndNotify(
      context.userId,
      data.feedback_id,
      data.body,
    );
  });

// ── My feedback (customer) ──────────────────────────────────────────────────
export const getMyFeedback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchMyFeedback(context.userId));

// ── Public roadmap ──────────────────────────────────────────────────────────
const roadmapSchema = z.object({
  business_id: z.string().min(1).max(200),
});

export const getRoadmap = createServerFn({ method: "GET" })
  .validator((d) => roadmapSchema.parse(d))
  .handler(async ({ context, data }) => {
    const userId =
      (context as { userId?: string } | undefined)?.userId ?? undefined;
    return fetchRoadmap(data.business_id, userId);
  });

// ── Voting (authed) ─────────────────────────────────────────────────────────
const voteSchema = z.object({ feedback_id: z.string().uuid() });

export const castVote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => voteSchema.parse(d))
  .handler(async ({ context, data }) =>
    toggleVote(context.userId, data.feedback_id),
  );

const roadmapCommentSchema = z.object({
  feedback_id: z.string().uuid(),
  body: z.string().min(1).max(2000),
  author_name: z.string().min(1).max(120),
});

export const postRoadmapComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => roadmapCommentSchema.parse(d))
  .handler(async ({ context, data }) =>
    addRoadmapComment(
      context.userId,
      data.feedback_id,
      data.body,
      data.author_name,
    ),
  );

// ── Roadmap owner actions (add feature, set status) ─────────────────────────
const addFeatureSchema = z.object({
  business_id: z.string().min(1).max(200),
  title: z.string().min(2).max(150),
  body: z.string().max(2000).optional(),
  status: z.enum(["planned", "in_progress", "done"]).default("planned"),
  target_date: z.string().max(60).optional(),
});

export const addRoadmapFeature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => addFeatureSchema.parse(d))
  .handler(async ({ context, data }) =>
    createRoadmapFeature(
      context.userId,
      data.business_id,
      data.title,
      data.body,
      data.status,
      data.target_date,
    ),
  );

const setStatusSchema = z.object({
  feedback_id: z.string().uuid(),
  status: z.enum(["planned", "in_progress", "done"]),
  target_date: z.string().max(60).optional().nullable(),
});

export const updateRoadmapItemStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => setStatusSchema.parse(d))
  .handler(async ({ context, data }) =>
    setRoadmapItemStatus(
      context.userId,
      data.feedback_id,
      data.status,
      data.target_date,
    ),
  );

const deleteFeatureSchema = z.object({
  feedback_id: z.string().uuid(),
});

export const removeRoadmapFeature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => deleteFeatureSchema.parse(d))
  .handler(async ({ context, data }) =>
    deleteRoadmapFeature(context.userId, data.feedback_id),
  );

// ── Public key lookup for inline widget on profile pages ─────────────────────
const slugSchema = z.object({ slug: z.string().min(1).max(200) });

export const getWidgetPublicKey = createServerFn({ method: "GET" })
  .validator((d) => slugSchema.parse(d))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return { public_key: null };
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: bus } = await client
      .from("businesses")
      .select("id")
      .eq("slug", data.slug)
      .eq("status", "active")
      .maybeSingle();
    if (!bus) return { public_key: null };
    const { data: ws } = await client
      .from("widget_settings")
      .select("public_key, enabled")
      .eq("business_id", (bus as { id: string }).id)
      .maybeSingle();
    const row = ws as { public_key: string; enabled: boolean } | null;
    if (!row || !row.enabled) return { public_key: null };
    return { public_key: row.public_key };
  });

// ── Embed status (owner) ─────────────────────────────────────────────────────
export const getWidgetEmbedStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => businessIdSchema.parse(d))
  .handler(async ({ context, data }) =>
    fetchWidgetEmbedStatus(context.userId, data.business_id),
  );

// ── Inline feedback on business profile (4 tabs) ──────────────────────────────
const inlineFeedbackSchema = z.object({
  business_id: z.string().uuid(),
  type: z.enum(["report_issue", "request_feature", "share_feedback"]),
  title: z.string().min(2).max(200),
  body: z.string().max(5000).optional(),
  page_url: z.string().max(500).optional(),
  email: z.string().email().optional(),
  author_name: z.string().max(120).optional(),
});

export const submitInlineFeedback = createServerFn({ method: "POST" })
  .validator((d) => inlineFeedbackSchema.parse(d))
  .handler(async ({ data }) => {
    return submitFeedbackByBusinessId(data);
  });

export const submitInlineFeedbackAuthed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => inlineFeedbackSchema.parse(d))
  .handler(async ({ context, data }) => {
    return submitFeedbackByBusinessId({
      ...data,
      user_id: context.userId,
    });
  });
