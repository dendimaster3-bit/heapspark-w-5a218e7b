-- Phase 15: add missing columns to business_claims for the claim workflow
ALTER TABLE public.business_claims
  ADD COLUMN IF NOT EXISTS brn text,
  ADD COLUMN IF NOT EXISTS doc_url text,
  ADD COLUMN IF NOT EXISTS phone_to_call text,
  ADD COLUMN IF NOT EXISTS called_owner boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS called_at timestamptz,
  ADD COLUMN IF NOT EXISTS called_notes text,
  ADD COLUMN IF NOT EXISTS reject_reason text,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid;

-- Grant stays the same (already authenticated/service_role from original migration)