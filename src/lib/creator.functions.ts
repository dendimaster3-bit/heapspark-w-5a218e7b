/**
 * Creator platform server functions (thin wrappers).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  fetchCreatorProfile,
  fetchCreatorSettings,
  fetchOpenTasks,
  fetchMyClaims,
  fetchMySubmissions,
  isEligible,
  type CreatorProfile,
  type CreatorTask,
  type CreatorClaim,
  type CreatorSubmission,
  type CreatorSettings,
} from "./creator.server";

export type {
  CreatorProfile,
  CreatorTask,
  CreatorClaim,
  CreatorSubmission,
  CreatorSettings,
};

/* eslint-disable @typescript-eslint/no-explicit-any */

// ── Public: settings (for landing page) ──
export const getCreatorSettings = createServerFn({ method: "GET" }).handler(
  async () => {
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    return fetchCreatorSettings(supabaseAdmin as any);
  },
);

// ── Authed: get my creator profile ──
export const getMyCreatorProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    return fetchCreatorProfile(context.supabase as any, context.userId);
  });

// ── Authed: create creator profile (sign-up) ──
const signUpSchema = z.object({
  display_name: z.string().min(1).max(120),
  date_of_birth: z.string().min(1),
  phone: z.string().max(60).optional(),
  social_handles: z.record(z.string(), z.string()).default({}),
  follower_counts: z.record(z.string(), z.number()).default({}),
  follower_proof: z.record(z.string(), z.string()).optional(),
  niche: z.string().min(1).max(60),
  district_slug: z.string().max(120).optional(),
  languages: z.array(z.string()).default([]),
  portfolio_links: z.array(z.string().url()).max(6).default([]),
  accepted_terms: z.boolean(),
});

export const createCreatorProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => signUpSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;

    // Refuse under 18
    const dob = new Date(data.date_of_birth);
    const age = Math.floor(
      (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
    );
    if (age < 18) {
      throw new Error("You must be 18 or over to join as a creator.");
    }
    if (!data.accepted_terms) {
      throw new Error("You must accept the creator terms to continue.");
    }

    const { data: existing } = await supabase
      .from("creator_profiles")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (existing) {
      throw new Error("You already have a creator profile.");
    }

    const { data: row, error } = await supabase
      .from("creator_profiles")
      .insert({
        user_id: userId,
        display_name: data.display_name,
        date_of_birth: data.date_of_birth,
        phone: data.phone ?? null,
        social_handles: data.social_handles,
        follower_counts: data.follower_counts,
        follower_proof: (data.follower_proof as any) ?? null,
        niche: data.niche,
        district_slug: data.district_slug ?? null,
        languages: data.languages,
        portfolio_links: data.portfolio_links,
        accepted_terms: true,
      })
      .select("id")
      .single();
    if (error || !row) {
      throw new Error(`Failed to create creator profile: ${error?.message}`);
    }
    return { id: row.id as string };
  });

// ── Authed: get task board (eligible tasks) ──
export const getCreatorTaskBoard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const profile = await fetchCreatorProfile(
      context.supabase as any,
      context.userId,
    );
    if (!profile) return { profile: null, tasks: [] as CreatorTask[] };
    const tasks = await fetchOpenTasks(context.supabase as any);
    const eligible = tasks.filter((t) => isEligible(profile, t));
    return { profile, tasks: eligible };
  });

// ── Authed: my claims ──
export const getMyCreatorClaims = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const profile = await fetchCreatorProfile(
      context.supabase as any,
      context.userId,
    );
    if (!profile) return [];
    return fetchMyClaims(context.supabase as any, profile.id);
  });

// ── Authed: my submissions ──
export const getMyCreatorSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const profile = await fetchCreatorProfile(
      context.supabase as any,
      context.userId,
    );
    if (!profile) return [];
    return fetchMySubmissions(context.supabase as any, profile.id);
  });

// ── Authed: claim a task ──
const claimSchema = z.object({
  task_id: z.string().uuid(),
  kind: z.enum(["claim", "apply"]).default("claim"),
  pitch: z.string().max(2000).optional(),
});

export const claimCreatorTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => claimSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const profile = await fetchCreatorProfile(supabase as any, userId);
    if (!profile) throw new Error("Create your creator profile first.");
    if (profile.is_paused || profile.is_banned)
      throw new Error("Your creator account is paused or banned.");

    const { data: task } = await supabase
      .from("creator_tasks")
      .select("*")
      .eq("id", data.task_id)
      .maybeSingle();
    if (!task || !task.is_open || !task.brief_approved)
      throw new Error("Task is not available.");

    if (!isEligible(profile, task as CreatorTask))
      throw new Error("You are not eligible for this task.");

    // Check slots for claim type
    if (data.kind === "claim") {
      if (task.slots_taken >= task.slots_total)
        throw new Error("No slots left for this task.");
    }

    // Check no existing active claim
    const { data: existing } = await supabase
      .from("creator_task_claims")
      .select("id")
      .eq("task_id", data.task_id)
      .eq("creator_id", profile.id)
      .in("status", ["active", "approved"])
      .maybeSingle();
    if (existing) throw new Error("You already claimed this task.");

    const deadline = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

    const { data: claim, error } = await supabase
      .from("creator_task_claims")
      .insert({
        task_id: data.task_id,
        creator_id: profile.id,
        kind: data.kind,
        pitch: data.pitch ?? null,
        status: "active",
        deadline: data.kind === "claim" ? deadline : null,
      })
      .select("id")
      .single();
    if (error || !claim) throw new Error(`Failed to claim: ${error?.message}`);

    // Increment slots_taken for claim type
    if (data.kind === "claim") {
      await supabase
        .from("creator_tasks")
        .update({ slots_taken: task.slots_taken + 1 })
        .eq("id", data.task_id);
    }

    return { claim_id: claim.id as string };
  });

// ── Authed: submit work ──
const submitSchema = z.object({
  claim_id: z.string().uuid(),
  post_url: z.string().url().optional(),
  file_path: z.string().optional(),
  file_hash: z.string().optional(),
  screenshot_path: z.string().optional(),
  disclosure_confirmed: z.boolean(),
  rights_confirmed: z.boolean(),
});

export const submitCreatorWork = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => submitSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const profile = await fetchCreatorProfile(supabase as any, userId);
    if (!profile) throw new Error("No creator profile.");

    if (!data.rights_confirmed)
      throw new Error("You must confirm content rights.");
    if (!data.disclosure_confirmed)
      throw new Error("You must confirm paid-content disclosure.");

    const { data: claim } = await supabase
      .from("creator_task_claims")
      .select("id, task_id, status")
      .eq("id", data.claim_id)
      .eq("creator_id", profile.id)
      .maybeSingle();
    if (!claim) throw new Error("Claim not found.");
    if (claim.status !== "active" && claim.status !== "approved")
      throw new Error("This claim is no longer active.");

    // Duplicate hash check
    if (data.file_hash) {
      const { data: dup } = await supabase
        .from("creator_submissions")
        .select("id")
        .eq("file_hash", data.file_hash)
        .maybeSingle();
      if (dup) throw new Error("This file has already been submitted.");
    }

    const { data: sub, error } = await supabase
      .from("creator_submissions")
      .insert({
        task_id: claim.task_id,
        claim_id: data.claim_id,
        creator_id: profile.id,
        post_url: data.post_url ?? null,
        file_path: data.file_path ?? null,
        file_hash: data.file_hash ?? null,
        screenshot_path: data.screenshot_path ?? null,
        disclosure_confirmed: data.disclosure_confirmed,
        rights_confirmed: data.rights_confirmed,
        status: "pending",
      })
      .select("id")
      .single();
    if (error || !sub) throw new Error(`Failed to submit: ${error?.message}`);

    // Mark claim as approved (work submitted)
    await supabase
      .from("creator_task_claims")
      .update({ status: "approved" })
      .eq("id", data.claim_id);

    return { submission_id: sub.id as string };
  });

// ── Authed: get wallet (earnings ledger) ──
export const getCreatorWallet = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data } = await supabase
      .from("referral_earnings")
      .select("*")
      .eq("referrer_user_id", userId)
      .order("created_at", { ascending: false });
    const rows = (data ?? []) as any[] as Array<{
      id: string;
      amount_rs: number;
      status: string;
      source: string;
      available_at: string | null;
      created_at: string;
    }>;
    const pending = rows
      .filter((r) => r.status === "pending")
      .reduce((a, r) => a + Number(r.amount_rs), 0);
    const available = rows
      .filter((r) => r.status === "available")
      .reduce((a, r) => a + Number(r.amount_rs), 0);
    const paid = rows
      .filter((r) => r.status === "paid")
      .reduce((a, r) => a + Number(r.amount_rs), 0);
    return { rows, pending, available, paid };
  });
