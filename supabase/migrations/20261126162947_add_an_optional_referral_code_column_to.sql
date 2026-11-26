-- Add optional referral_code to BFCM claims (read from the hs_ref cookie)
ALTER TABLE public.bfcm_claims
  ADD COLUMN IF NOT EXISTS referral_code text;