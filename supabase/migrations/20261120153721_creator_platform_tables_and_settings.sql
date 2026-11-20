-- Phase 14: Creator platform
-- Add creator settings columns to the single-row settings table
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS creator_hold_days integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS creator_min_payout_rs numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS creator_credit_bonus_pct numeric NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS creator_changes_rounds integer NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS creator_strikes_pause integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS creator_review_block_days integer NOT NULL DEFAULT 90,
  ADD COLUMN IF NOT EXISTS creator_task_fee_pct numeric NOT NULL DEFAULT 20,
  ADD COLUMN IF NOT EXISTS creator_task_plans jsonb NOT NULL DEFAULT '["blaze","partner"]'::jsonb,
  ADD COLUMN IF NOT EXISTS creator_business_autoapprove_days integer NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS creator_upload_max_mb integer NOT NULL DEFAULT 500,
  ADD COLUMN IF NOT EXISTS creator_level_rules jsonb NOT NULL DEFAULT '{"newcomer":{"min_approved":0,"min_quality":0},"rising":{"min_approved":5,"min_quality":4},"pro":{"min_approved":20,"min_quality":4.3}}'::jsonb;

-- Extend referral_earnings into the shared earnings ledger without touching existing rows
ALTER TABLE public.referral_earnings
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'referral',
  ADD COLUMN IF NOT EXISTS claim_id uuid,
  ADD COLUMN IF NOT EXISTS task_id uuid;

ALTER TABLE public.referral_earnings
  DROP CONSTRAINT IF EXISTS referral_earnings_source_chk;
ALTER TABLE public.referral_earnings
  ADD CONSTRAINT referral_earnings_source_chk
  CHECK (source IN ('referral','creator_task','creator_bonus','challenge'));

-- ── creator_profiles ──
CREATE TABLE IF NOT EXISTS public.creator_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  date_of_birth date NOT NULL,
  phone text,
  social_handles jsonb NOT NULL DEFAULT '{}'::jsonb,
  follower_counts jsonb NOT NULL DEFAULT '{}'::jsonb,
  follower_proof jsonb,
  niche text NOT NULL,
  district_slug text,
  languages text[] NOT NULL DEFAULT '{}',
  portfolio_links text[] NOT NULL DEFAULT '{}',
  accepted_terms boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  level text NOT NULL DEFAULT 'newcomer',
  avg_quality numeric(3,2) NOT NULL DEFAULT 0,
  approved_count integer NOT NULL DEFAULT 0,
  strikes integer NOT NULL DEFAULT 0,
  is_paused boolean NOT NULL DEFAULT false,
  is_banned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.creator_profiles TO authenticated;
GRANT ALL ON public.creator_profiles TO service_role;
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creators read own profile" ON public.creator_profiles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Creators insert own profile" ON public.creator_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Creators update own profile" ON public.creator_profiles
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- ── creator_tasks ──
CREATE TABLE IF NOT EXISTS public.creator_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  brief text NOT NULL,
  task_type text NOT NULL,
  platform text NOT NULL,
  niche text,
  min_level text NOT NULL DEFAULT 'newcomer',
  min_followers integer NOT NULL DEFAULT 0,
  reward_rs numeric(10,2) NOT NULL DEFAULT 0,
  slots_total integer NOT NULL DEFAULT 1,
  slots_taken integer NOT NULL DEFAULT 0,
  deadline timestamptz NOT NULL,
  bonus_rules jsonb,
  is_open boolean NOT NULL DEFAULT true,
  is_pick boolean NOT NULL DEFAULT false,
  funded_by_business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  brief_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT creator_tasks_type_chk CHECK (task_type IN ('ugc_video','post','reel','spotlight','story')),
  CONSTRAINT creator_tasks_platform_chk CHECK (platform IN ('instagram','facebook','tiktok','youtube','any'))
);

GRANT SELECT ON public.creator_tasks TO authenticated;
GRANT ALL ON public.creator_tasks TO service_role;
ALTER TABLE public.creator_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read open tasks" ON public.creator_tasks
  FOR SELECT TO authenticated USING (true);

-- ── creator_task_claims ──
CREATE TABLE IF NOT EXISTS public.creator_task_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.creator_tasks(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'claim',
  pitch text,
  status text NOT NULL DEFAULT 'active',
  deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT claims_kind_chk CHECK (kind IN ('claim','apply')),
  CONSTRAINT claims_status_chk CHECK (status IN ('active','approved','rejected','expired','withdrawn'))
);

GRANT SELECT, INSERT, UPDATE ON public.creator_task_claims TO authenticated;
GRANT ALL ON public.creator_task_claims TO service_role;
ALTER TABLE public.creator_task_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Creators read own claims" ON public.creator_task_claims
  FOR SELECT TO authenticated USING (
    creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid())
  );

-- ── creator_submissions ──
CREATE TABLE IF NOT EXISTS public.creator_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.creator_tasks(id) ON DELETE CASCADE,
  claim_id uuid NOT NULL REFERENCES public.creator_task_claims(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  post_url text,
  file_path text,
  file_hash text,
  screenshot_path text,
  disclosure_confirmed boolean NOT NULL DEFAULT false,
  rights_confirmed boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  quality_score integer,
  review_note text,
  changes_round integer NOT NULL DEFAULT 0,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid,
  CONSTRAINT submissions_status_chk CHECK (status IN ('pending','approved','changes_requested','rejected'))
);

GRANT SELECT, INSERT, UPDATE ON public.creator_submissions TO authenticated;
GRANT ALL ON public.creator_submissions TO service_role;
ALTER TABLE public.creator_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Creators read own submissions" ON public.creator_submissions
  FOR SELECT TO authenticated USING (
    creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid())
  );

-- ── creator_strikes ──
CREATE TABLE IF NOT EXISTS public.creator_strikes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  reason text NOT NULL,
  task_id uuid REFERENCES public.creator_tasks(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.creator_strikes TO authenticated;
GRANT ALL ON public.creator_strikes TO service_role;
ALTER TABLE public.creator_strikes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Creators read own strikes" ON public.creator_strikes
  FOR SELECT TO authenticated USING (
    creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid())
  );

-- ── creator_challenges ──
CREATE TABLE IF NOT EXISTS public.creator_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  month date NOT NULL,
  prize_rs numeric(10,2) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.creator_challenges TO authenticated;
GRANT ALL ON public.creator_challenges TO service_role;
ALTER TABLE public.creator_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read challenges" ON public.creator_challenges
  FOR SELECT TO authenticated USING (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_creator_tasks_open ON public.creator_tasks (is_open, deadline);
CREATE INDEX IF NOT EXISTS idx_creator_claims_creator ON public.creator_task_claims (creator_id);
CREATE INDEX IF NOT EXISTS idx_creator_submissions_creator ON public.creator_submissions (creator_id);
CREATE INDEX IF NOT EXISTS idx_referral_earnings_source ON public.referral_earnings (source);