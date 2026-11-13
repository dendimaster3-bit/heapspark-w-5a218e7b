-- Phase 11: Referral backend
-- All amounts come from settings. Rewards are recurring and only created from a paid membership payment.

-- ── Extend settings with referral configuration ──
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS referral_reward_spark_monthly_rs numeric DEFAULT 100,
  ADD COLUMN IF NOT EXISTS referral_reward_spark_yearly_rs numeric DEFAULT 1000,
  ADD COLUMN IF NOT EXISTS referral_reward_blaze_monthly_rs numeric DEFAULT 500,
  ADD COLUMN IF NOT EXISTS referral_reward_blaze_yearly_rs numeric DEFAULT 5000,
  ADD COLUMN IF NOT EXISTS referral_hold_days int DEFAULT 30,
  ADD COLUMN IF NOT EXISTS referral_min_payout_rs numeric DEFAULT 500,
  ADD COLUMN IF NOT EXISTS referral_cookie_days int DEFAULT 60,
  ADD COLUMN IF NOT EXISTS referral_overdue_end_days int DEFAULT 30,
  ADD COLUMN IF NOT EXISTS referral_max_months int,
  ADD COLUMN IF NOT EXISTS referral_program_on boolean DEFAULT true;

-- ── Extend businesses with referred_by_code ──
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS referred_by_code text;

-- ── Extend referral_codes ──
ALTER TABLE public.referral_codes
  ADD COLUMN IF NOT EXISTS full_name text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS clicks int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS disabled boolean DEFAULT false;

-- ── Extend referrals ──
ALTER TABLE public.referrals
  ADD COLUMN IF NOT EXISTS plan text,
  ADD COLUMN IF NOT EXISTS billing_cycle text,
  ADD COLUMN IF NOT EXISTS next_renewal_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_payment_at timestamptz,
  ADD COLUMN IF NOT EXISTS ended_at timestamptz,
  ADD COLUMN IF NOT EXISTS end_reason text,
  ADD COLUMN IF NOT EXISTS total_earned_rs numeric DEFAULT 0;

-- ── referral_earnings ──
CREATE TABLE IF NOT EXISTS public.referral_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id uuid REFERENCES public.referrals(id) ON DELETE CASCADE,
  referrer_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL,
  amount_rs numeric NOT NULL DEFAULT 0,
  plan text,
  billing_cycle text,
  period_label text,
  status text NOT NULL DEFAULT 'pending',
  available_at timestamptz,
  payout_id uuid,
  cancel_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.referral_earnings TO authenticated;
GRANT ALL ON public.referral_earnings TO service_role;
ALTER TABLE public.referral_earnings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "referral_earnings_owner_read"
  ON public.referral_earnings FOR SELECT TO authenticated
  USING (referrer_user_id = auth.uid());

CREATE POLICY "referral_earnings_owner_update"
  ON public.referral_earnings FOR UPDATE TO authenticated
  USING (referrer_user_id = auth.uid());

-- ── referral_payouts ──
CREATE TABLE IF NOT EXISTS public.referral_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_rs numeric NOT NULL DEFAULT 0,
  deductions_rs numeric DEFAULT 0,
  status text NOT NULL DEFAULT 'requested',
  bank_snapshot jsonb,
  bank_reference text,
  paid_at timestamptz,
  reject_reason text,
  proof_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.referral_payouts TO authenticated;
GRANT ALL ON public.referral_payouts TO service_role;
ALTER TABLE public.referral_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "referral_payouts_owner_read"
  ON public.referral_payouts FOR SELECT TO authenticated
  USING (referrer_user_id = auth.uid());

CREATE POLICY "referral_payouts_owner_insert"
  ON public.referral_payouts FOR INSERT TO authenticated
  WITH CHECK (referrer_user_id = auth.uid());

-- ── payout_accounts ──
CREATE TABLE IF NOT EXISTS public.payout_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  account_holder_name text,
  bank text,
  account_number text,
  iban text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  blocked_until timestamptz
);

GRANT SELECT, INSERT, UPDATE ON public.payout_accounts TO authenticated;
GRANT ALL ON public.payout_accounts TO service_role;
ALTER TABLE public.payout_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "payout_accounts_owner_all"
  ON public.payout_accounts FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── account_credits ──
CREATE TABLE IF NOT EXISTS public.account_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_rs numeric NOT NULL DEFAULT 0,
  source text,
  referral_payout_id uuid REFERENCES public.referral_payouts(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.account_credits TO authenticated;
GRANT ALL ON public.account_credits TO service_role;
ALTER TABLE public.account_credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "account_credits_owner_read"
  ON public.account_credits FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "account_credits_owner_insert"
  ON public.account_credits FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Index for lookups
CREATE INDEX IF NOT EXISTS idx_referral_earnings_referrer ON public.referral_earnings(referrer_user_id);
CREATE INDEX IF NOT EXISTS idx_referral_earnings_payment ON public.referral_earnings(payment_id);
CREATE INDEX IF NOT EXISTS idx_referral_earnings_referral ON public.referral_earnings(referral_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON public.referrals(referrer_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_business ON public.referrals(referred_business_id);
CREATE INDEX IF NOT EXISTS idx_referral_payouts_referrer ON public.referral_payouts(referrer_user_id);