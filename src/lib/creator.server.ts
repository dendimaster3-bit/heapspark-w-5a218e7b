/**
 * Creator platform server-only helpers.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyDb = any;

export interface CreatorProfile {
  id: string;
  user_id: string;
  display_name: string;
  date_of_birth: string;
  phone: string | null;
  social_handles: Record<string, string>;
  follower_counts: Record<string, number>;
  follower_proof: any;
  niche: string;
  district_slug: string | null;
  languages: string[];
  portfolio_links: string[];
  accepted_terms: boolean;
  is_verified: boolean;
  level: string;
  avg_quality: number;
  approved_count: number;
  strikes: number;
  is_paused: boolean;
  is_banned: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatorTask {
  id: string;
  title: string;
  brief: string;
  task_type: string;
  platform: string;
  niche: string | null;
  min_level: string;
  min_followers: number;
  reward_rs: number;
  slots_total: number;
  slots_taken: number;
  deadline: string;
  bonus_rules: any;
  is_open: boolean;
  is_pick: boolean;
  funded_by_business_id: string | null;
  brief_approved: boolean;
  created_at: string;
}

export interface CreatorClaim {
  id: string;
  task_id: string;
  creator_id: string;
  kind: string;
  pitch: string | null;
  status: string;
  deadline: string | null;
  created_at: string;
}

export interface CreatorSubmission {
  id: string;
  task_id: string;
  claim_id: string;
  creator_id: string;
  post_url: string | null;
  file_path: string | null;
  file_hash: string | null;
  screenshot_path: string | null;
  disclosure_confirmed: boolean;
  rights_confirmed: boolean;
  status: string;
  quality_score: number | null;
  review_note: string | null;
  changes_round: number;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface CreatorSettings {
  creator_hold_days: number;
  creator_min_payout_rs: number;
  creator_credit_bonus_pct: number;
  creator_changes_rounds: number;
  creator_strikes_pause: number;
  creator_review_block_days: number;
  creator_task_fee_pct: number;
  creator_task_plans: string[];
  creator_business_autoapprove_days: number;
  creator_upload_max_mb: number;
  creator_level_rules: Record<
    string,
    { min_approved: number; min_quality: number }
  >;
}

export async function fetchCreatorSettings(
  db: AnyDb,
): Promise<CreatorSettings> {
  const { data } = await db
    .from("settings")
    .select(
      "creator_hold_days, creator_min_payout_rs, creator_credit_bonus_pct, creator_changes_rounds, creator_strikes_pause, creator_review_block_days, creator_task_fee_pct, creator_task_plans, creator_business_autoapprove_days, creator_upload_max_mb, creator_level_rules",
    )
    .eq("id", 1)
    .maybeSingle();
  return (data ?? {}) as CreatorSettings;
}

export async function fetchCreatorProfile(
  db: AnyDb,
  userId: string,
): Promise<CreatorProfile | null> {
  const { data } = await db
    .from("creator_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return (data as CreatorProfile) ?? null;
}

export async function fetchOpenTasks(db: AnyDb): Promise<CreatorTask[]> {
  const { data } = await db
    .from("creator_tasks")
    .select("*")
    .eq("is_open", true)
    .eq("brief_approved", true)
    .order("deadline", { ascending: true });
  return (data ?? []) as CreatorTask[];
}

export async function fetchMyClaims(
  db: AnyDb,
  creatorId: string,
): Promise<CreatorClaim[]> {
  const { data } = await db
    .from("creator_task_claims")
    .select("*")
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false });
  return (data ?? []) as CreatorClaim[];
}

export async function fetchMySubmissions(
  db: AnyDb,
  creatorId: string,
): Promise<CreatorSubmission[]> {
  const { data } = await db
    .from("creator_submissions")
    .select("*")
    .eq("creator_id", creatorId)
    .order("submitted_at", { ascending: false });
  return (data ?? []) as CreatorSubmission[];
}

/** Compute creator level from approved count + avg quality. */
export function computeLevel(
  approvedCount: number,
  avgQuality: number,
  rules: Record<string, { min_approved: number; min_quality: number }>,
): string {
  let level = "newcomer";
  if (
    approvedCount >= (rules.pro?.min_approved ?? 999) &&
    avgQuality >= (rules.pro?.min_quality ?? 999)
  ) {
    level = "pro";
  } else if (
    approvedCount >= (rules.rising?.min_approved ?? 999) &&
    avgQuality >= (rules.rising?.min_quality ?? 999)
  ) {
    level = "rising";
  }
  return level;
}

/** Is the creator eligible for a task based on level + followers + niche? */
export function isEligible(
  profile: CreatorProfile,
  task: CreatorTask,
): boolean {
  const levelOrder: Record<string, number> = {
    newcomer: 0,
    rising: 1,
    pro: 2,
  };
  if (levelOrder[profile.level] < levelOrder[task.min_level]) return false;
  const totalFollowers = Object.values(profile.follower_counts ?? {}).reduce(
    (a: number, b) => a + (Number(b) || 0),
    0,
  );
  if (totalFollowers < task.min_followers) return false;
  if (task.niche && profile.niche !== task.niche) return false;
  return true;
}
