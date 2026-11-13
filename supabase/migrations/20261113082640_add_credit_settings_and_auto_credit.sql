ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS credit_expiry_months integer,
  ADD COLUMN IF NOT EXISTS email_notifications boolean DEFAULT false;

-- auto_credit_membership flag on profiles (Pay my membership with my rewards)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS auto_credit_membership boolean DEFAULT false;

-- Add method column to payments to track 'credit' vs 'CRM'
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS method text DEFAULT 'CRM';

-- Add source_detail / note to account_credits for ledger clarity
ALTER TABLE public.account_credits
  ADD COLUMN IF NOT EXISTS note text,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz;

-- Add credit_used_rs to payments to record how much credit was applied
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS credit_used_rs numeric DEFAULT 0;