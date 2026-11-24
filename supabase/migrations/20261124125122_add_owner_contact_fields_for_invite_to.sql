-- Phase 15b: invite-to-claim — owner contact fields on community submissions + businesses
ALTER TABLE public.community_submissions
  ADD COLUMN IF NOT EXISTS owner_name text,
  ADD COLUMN IF NOT EXISTS owner_email text,
  ADD COLUMN IF NOT EXISTS owner_phone text,
  ADD COLUMN IF NOT EXISTS invite_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS invite_token text;

ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS owner_name text,
  ADD COLUMN IF NOT EXISTS owner_email text,
  ADD COLUMN IF NOT EXISTS owner_phone text;

-- Index for invite token lookup
CREATE INDEX IF NOT EXISTS idx_community_submissions_invite_token
  ON public.community_submissions(invite_token) WHERE invite_token IS NOT NULL;

-- Allow authenticated to update own community submissions (for invite resend)
CREATE POLICY "update_own_community_submissions" ON public.community_submissions
  FOR UPDATE TO authenticated USING (user_id = auth.uid());