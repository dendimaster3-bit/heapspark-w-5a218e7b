/**
 * Phase 7 Launchpad server functions (thin wrappers).
 * Public reads for listing/detail/comments; authed writes for create/
 * upvote/unupvote/comment; authed reads for owner launches + my upvotes;
 * superadmin status changes.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  fetchPublicLaunches,
  fetchLaunchBySlug,
  fetchLaunchComments,
  fetchOwnerLaunches,
  fetchMyUpvotedLaunches,
  fetchLaunchesForBusiness,
  fetchAllLaunchesForAdmin,
  adminClient,
} from "./launch.reads";
import {
  createLaunch,
  updateLaunch,
  upvoteLaunch,
  unupvoteLaunch,
  addLaunchComment,
  setLaunchStatus,
} from "./launch.writes";
import type {
  PublicLaunch,
  LaunchCommentRow,
  OwnerLaunch,
  LaunchTab,
  LaunchStatus,
} from "./launch.types";

export type {
  PublicLaunch,
  LaunchCommentRow,
  OwnerLaunch,
  LaunchTab,
  LaunchStatus,
};

// ── Public reads ────────────────────────────────────────────────

const tabSchema = z.object({
  tab: z.enum(["today", "week", "month", "all"]).default("today"),
});

export const getPublicLaunches = createServerFn({ method: "GET" })
  .validator((d) => tabSchema.parse(d))
  .handler(async ({ data, context }) => {
    const userId = (context as unknown as { userId?: string } | null)?.userId;
    return fetchPublicLaunches(data.tab, userId);
  });

const slugSchema = z.object({ slug: z.string().min(1).max(200) });

export const getLaunchBySlug = createServerFn({ method: "GET" })
  .validator((d) => slugSchema.parse(d))
  .handler(async ({ data, context }) => {
    const userId = (context as unknown as { userId?: string } | null)?.userId;
    return fetchLaunchBySlug(data.slug, userId);
  });

const launchIdSchema = z.object({ launch_id: z.string().uuid() });

export const getLaunchComments = createServerFn({ method: "GET" })
  .validator((d) => launchIdSchema.parse(d))
  .handler(async ({ data }) => fetchLaunchComments(data.launch_id));

const businessIdSchema = z.object({ business_id: z.string().uuid() });

export const getBusinessLaunches = createServerFn({ method: "GET" })
  .validator((d) => businessIdSchema.parse(d))
  .handler(async ({ data }) => fetchLaunchesForBusiness(data.business_id));

// ── Authed reads ────────────────────────────────────────────────

export const getOwnerLaunches = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchOwnerLaunches(context.userId));

export const getMyUpvotedLaunches = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchMyUpvotedLaunches(context.userId));

// ── Authed writes ───────────────────────────────────────────────

const createLaunchSchema = z.object({
  name: z.string().min(2).max(120),
  tagline: z.string().min(1).max(60),
  description: z.string().min(1).max(5000),
  url: z.string().url().max(500).optional(),
  logo: z.string().url().max(500).optional(),
  images: z.array(z.string().url()).max(4).optional(),
  launch_date: z.string().min(1).max(20),
  business_id: z.string().uuid().nullable().optional(),
  contact_email: z.string().max(255).nullable().optional(),
  contact_whatsapp: z.string().max(30).nullable().optional(),
});

export const createLaunchFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createLaunchSchema.parse(d))
  .handler(async ({ context, data }) => createLaunch(context.userId, data));

export const upvoteLaunchFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => launchIdSchema.parse(d))
  .handler(async ({ context, data }) =>
    upvoteLaunch(context.userId, data.launch_id),
  );

export const unupvoteLaunchFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => launchIdSchema.parse(d))
  .handler(async ({ context, data }) =>
    unupvoteLaunch(context.userId, data.launch_id),
  );

const commentSchema = z.object({
  launch_id: z.string().uuid(),
  body: z.string().min(1).max(2000),
});

export const addLaunchCommentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => commentSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("full_name")
      .eq("id", context.userId)
      .maybeSingle();
    const name =
      (profile as { full_name: string | null } | null)?.full_name ||
      "Heapspark user";
    return addLaunchComment(context.userId, data.launch_id, name, data.body);
  });

// ── Superadmin ───────────────────────────────────────────────────

const setStatusSchema = z.object({
  launch_id: z.string().uuid(),
  status: z.enum([
    "draft",
    "pending_payment",
    "pending_review",
    "scheduled",
    "live",
    "archived",
  ]),
});

export const setLaunchStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => setStatusSchema.parse(d))
  .handler(async ({ context, data }) =>
    setLaunchStatus(context.userId, data.launch_id, data.status),
  );

export const getAllLaunchesForAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // superadmin check via admin client (service_role bypasses RLS so the
    // role lookup works regardless of the caller's user_roles visibility).
    const db = await adminClient();
    const { data: isAdmin } = await db.rpc("has_role", {
      _user_id: context.userId,
      _role: "superadmin",
    });
    if (!isAdmin) throw new Error("Unauthorized: superadmin only.");
    return fetchAllLaunchesForAdmin();
  });
