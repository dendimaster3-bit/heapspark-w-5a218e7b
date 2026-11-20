/**
 * Admin creator management server functions (thin wrappers).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/* eslint-disable @typescript-eslint/no-explicit-any */

async function requireSuperadmin(userId: string) {
  const { isSuperadmin } = await import("./phase2c.server");
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

// ── Admin: list all creator profiles ──
export const adminGetCreators = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const { data } = await (supabaseAdmin as any)
      .from("creator_profiles")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []) as any[];
  });

// ── Admin: list all tasks ──
export const adminGetCreatorTasks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const { data } = await (supabaseAdmin as any)
      .from("creator_tasks")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []) as any[];
  });

// ── Admin: list submissions pending review ──
export const adminGetCreatorSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const { data } = await (supabaseAdmin as any)
      .from("creator_submissions")
      .select("*, creator_profiles(display_name), creator_tasks(title)")
      .order("submitted_at", { ascending: false });
    return (data ?? []) as any[];
  });

// ── Admin: create a task ──
const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  brief: z.string().min(1).max(5000),
  task_type: z.enum(["ugc_video", "post", "reel", "spotlight", "story"]),
  platform: z.enum(["instagram", "facebook", "tiktok", "youtube", "any"]),
  niche: z.string().max(60).optional(),
  min_level: z.enum(["newcomer", "rising", "pro"]).default("newcomer"),
  min_followers: z.number().int().min(0).default(0),
  reward_rs: z.number().min(0),
  slots_total: z.number().int().min(1).max(100),
  deadline: z.string(),
  bonus_rules: z.record(z.string(), z.unknown()).optional(),
  is_pick: z.boolean().default(false),
});

export const adminCreateCreatorTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createTaskSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    // Rule: a task can never ask for a Heapspark review or star rating
    const lower = (data.title + " " + data.brief).toLowerCase();
    if (
      lower.includes("heapspark review") ||
      lower.includes("star rating") ||
      lower.includes("5-star")
    ) {
      throw new Error(
        "Tasks cannot ask for a Heapspark review or star rating.",
      );
    }
    const { data: row, error } = await (supabaseAdmin as any)
      .from("creator_tasks")
      .insert({
        title: data.title,
        brief: data.brief,
        task_type: data.task_type,
        platform: data.platform,
        niche: data.niche ?? null,
        min_level: data.min_level,
        min_followers: data.min_followers,
        reward_rs: data.reward_rs,
        slots_total: data.slots_total,
        deadline: data.deadline,
        bonus_rules: (data.bonus_rules as any) ?? null,
        is_pick: data.is_pick,
        is_open: true,
        brief_approved: true,
      })
      .select("id")
      .single();
    if (error || !row)
      throw new Error(`Failed to create task: ${error?.message}`);
    return { id: row.id as string };
  });

// ── Admin: review a submission ──
const reviewSchema = z.object({
  submission_id: z.string().uuid(),
  decision: z.enum(["approved", "changes_requested", "rejected"]),
  quality_score: z.number().int().min(1).max(5).optional(),
  note: z.string().max(2000).optional(),
});

export const adminReviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => reviewSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    const { data: sub } = await db
      .from("creator_submissions")
      .select("id, creator_id, task_id")
      .eq("id", data.submission_id)
      .maybeSingle();
    if (!sub) throw new Error("Submission not found.");

    await db
      .from("creator_submissions")
      .update({
        status: data.decision,
        quality_score: data.quality_score ?? null,
        review_note: data.note ?? null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: context.userId,
      })
      .eq("id", data.submission_id);

    // On approve: create an earnings row + recompute level
    if (data.decision === "approved") {
      const { data: task } = await db
        .from("creator_tasks")
        .select("reward_rs")
        .eq("id", sub.task_id)
        .maybeSingle();
      const reward = task ? Number(task.reward_rs) : 0;

      const { data: profile } = await db
        .from("creator_profiles")
        .select("user_id, approved_count, avg_quality")
        .eq("id", sub.creator_id)
        .maybeSingle();

      const { data: settings } = await db
        .from("settings")
        .select("creator_hold_days")
        .eq("id", 1)
        .maybeSingle();
      const holdDays = settings?.creator_hold_days ?? 3;

      await db.from("referral_earnings").insert({
        referrer_user_id: profile?.user_id ?? null,
        source: "creator_task",
        task_id: sub.task_id,
        claim_id: sub.id,
        amount_rs: reward,
        status: "pending",
        available_at: new Date(Date.now() + holdDays * 86400000).toISOString(),
      });

      // Recompute approved count + avg quality
      const { data: allSubs } = await db
        .from("creator_submissions")
        .select("quality_score")
        .eq("creator_id", sub.creator_id)
        .eq("status", "approved");
      const approved = (allSubs ?? []).filter(
        (s: any) => s.quality_score != null,
      );
      const count = approved.length;
      const avg =
        count > 0
          ? approved.reduce((a: number, s: any) => a + s.quality_score, 0) /
            count
          : 0;

      const { data: settings2 } = await db
        .from("settings")
        .select("creator_level_rules")
        .eq("id", 1)
        .maybeSingle();
      const rules = settings2?.creator_level_rules ?? {};
      let level = "newcomer";
      if (
        count >= (rules.pro?.min_approved ?? 999) &&
        avg >= (rules.pro?.min_quality ?? 999)
      )
        level = "pro";
      else if (
        count >= (rules.rising?.min_approved ?? 999) &&
        avg >= (rules.rising?.min_quality ?? 999)
      )
        level = "rising";

      await db
        .from("creator_profiles")
        .update({
          approved_count: count,
          avg_quality: Math.round(avg * 100) / 100,
          level,
        })
        .eq("id", sub.creator_id);
    }

    return { ok: true };
  });

// ── Admin: toggle verified / pause / ban ──
const profileActionSchema = z.object({
  profile_id: z.string().uuid(),
  action: z.enum(["verify", "unverify", "pause", "unpause", "ban", "unban"]),
});

export const adminCreatorProfileAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => profileActionSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const update: Record<string, unknown> = {};
    if (data.action === "verify") update.is_verified = true;
    if (data.action === "unverify") update.is_verified = false;
    if (data.action === "pause") update.is_paused = true;
    if (data.action === "unpause") update.is_paused = false;
    if (data.action === "ban") update.is_banned = true;
    if (data.action === "unban") update.is_banned = false;
    const { error } = await (supabaseAdmin as any)
      .from("creator_profiles")
      .update(update)
      .eq("id", data.profile_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
