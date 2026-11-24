-- Phase 15: community "Add a business" + "Claim this business"
-- Settings columns
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS community_add_on boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS community_daily_limit int DEFAULT 20,
  ADD COLUMN IF NOT EXISTS community_trusted_after int DEFAULT 5,
  ADD COLUMN IF NOT EXISTS community_duplicate_rule text DEFAULT 'name_global',
  ADD COLUMN IF NOT EXISTS contributor_claim_bonus_rs numeric DEFAULT 100;

-- Business columns for community + claims
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS added_via text DEFAULT 'owner',
  ADD COLUMN IF NOT EXISTS claim_status text DEFAULT 'claimed',
  ADD COLUMN IF NOT EXISTS added_by_user_id uuid REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS name_key text,
  ADD COLUMN IF NOT EXISTS phone_key text,
  ADD COLUMN IF NOT EXISTS brn text,
  ADD COLUMN IF NOT EXISTS claim_doc_url text,
  ADD COLUMN IF NOT EXISTS claim_phone text,
  ADD COLUMN IF NOT EXISTS removal_hidden boolean DEFAULT false;

-- Indexes for duplicate detection
CREATE INDEX IF NOT EXISTS idx_businesses_name_key ON public.businesses(name_key);
CREATE INDEX IF NOT EXISTS idx_businesses_phone_key ON public.businesses(phone_key);

-- Community submissions (add-a-business queue)
CREATE TABLE IF NOT EXISTS public.community_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  category_slug text,
  subcategory text,
  district_slug text,
  locality_slug text,
  address text,
  phone text,
  whatsapp text,
  website text,
  photo_url text,
  status text NOT NULL DEFAULT 'pending',
  reject_reason text,
  is_trusted boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id)
);

-- Business claims
CREATE TABLE IF NOT EXISTS public.business_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  brn text,
  doc_url text,
  phone_to_call text,
  status text NOT NULL DEFAULT 'pending',
  called_owner boolean DEFAULT false,
  called_at timestamptz,
  called_notes text,
  reject_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id)
);

-- Removal requests
CREATE TABLE IF NOT EXISTS public.removal_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text,
  phone_or_email text,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id)
);

-- Blocked name/phone keys (from approved removals)
CREATE TABLE IF NOT EXISTS public.blocked_business_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_key text,
  phone_key text,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Grants
GRANT SELECT ON public.community_submissions TO authenticated;
GRANT SELECT ON public.business_claims TO authenticated;
GRANT SELECT ON public.removal_requests TO authenticated;
GRANT SELECT ON public.blocked_business_keys TO authenticated;
GRANT ALL ON public.community_submissions TO service_role;
GRANT ALL ON public.business_claims TO service_role;
GRANT ALL ON public.removal_requests TO service_role;
GRANT ALL ON public.blocked_business_keys TO service_role;

-- RLS
ALTER TABLE public.community_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.removal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_business_keys ENABLE ROW LEVEL SECURITY;

-- Community submissions: owner can read own; service_role full
CREATE POLICY "read_own_community_submissions" ON public.community_submissions
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "service_all_community_submissions" ON public.community_submissions
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Business claims: owner can read own; service_role full
CREATE POLICY "read_own_business_claims" ON public.business_claims
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "service_all_business_claims" ON public.business_claims
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Removal requests: owner can read own; service_role full
CREATE POLICY "read_own_removal_requests" ON public.removal_requests
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "service_all_removal_requests" ON public.removal_requests
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Blocked keys: service_role only
CREATE POLICY "service_all_blocked_keys" ON public.blocked_business_keys
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Allow authenticated to insert community submissions, claims, removal requests
CREATE POLICY "insert_own_community_submissions" ON public.community_submissions
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "insert_own_business_claims" ON public.business_claims
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "insert_own_removal_requests" ON public.removal_requests
  FOR INSERT TO authenticated WITH CHECK (true);

-- Allow businesses added_by_user_id to be read (public businesses already readable)
-- Backfill name_key/phone_key for existing businesses
UPDATE public.businesses SET name_key = lower(regexp_replace(regexp_replace(name, '\s+(ltd|co|limited|ltee)\.?', '', 'gi'), '[^a-z0-9]', '', 'g')) WHERE name_key IS NULL;
UPDATE public.businesses SET phone_key = regexp_replace(coalesce(phone, whatsapp), '[^0-9+]', '', 'g') WHERE phone_key IS NULL AND coalesce(phone, whatsapp) IS NOT NULL;