-- Phase 2C Migration
-- 1. Add Phase 2C columns to businesses
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_claimed boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS claim_status text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS locked_price_rs numeric DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS locked_billing_cycle text DEFAULT NULL;

-- 2. Add Phase 2C columns to memberships
ALTER TABLE public.memberships
  ADD COLUMN IF NOT EXISTS locked_price_rs numeric DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS locked_billing_cycle text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS amount_rs numeric DEFAULT NULL;

-- 3. Create business_members table (staff logins)
CREATE TABLE IF NOT EXISTS public.business_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'staff',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(business_id, user_id)
);

-- Grants & RLS for business_members
GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_members TO authenticated;
GRANT ALL ON public.business_members TO service_role;
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners and staff read business members"
  ON public.business_members
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_members.business_id AND b.owner_id = auth.uid()
    )
  );

CREATE POLICY "Owners insert business members"
  ON public.business_members
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_members.business_id AND b.owner_id = auth.uid()
    )
  );

CREATE POLICY "Owners update business members"
  ON public.business_members
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_members.business_id AND b.owner_id = auth.uid()
    )
  );

CREATE POLICY "Owners delete business members"
  ON public.business_members
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_members.business_id AND b.owner_id = auth.uid()
    )
  );

-- 4. Create business_claims table (claim unclaimed business requests)
CREATE TABLE IF NOT EXISTS public.business_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  notes text DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Grants & RLS for business_claims
GRANT SELECT, INSERT ON public.business_claims TO authenticated;
GRANT ALL ON public.business_claims TO service_role;
ALTER TABLE public.business_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own claim requests"
  ON public.business_claims
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users insert own claim requests"
  ON public.business_claims
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- 5. Create credits table (launch & audit credits)
CREATE TABLE IF NOT EXISTS public.credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  kind text NOT NULL, -- 'launch' | 'audit'
  amount integer NOT NULL DEFAULT 1,
  reason text DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Grants & RLS for credits
GRANT SELECT ON public.credits TO authenticated;
GRANT ALL ON public.credits TO service_role;
ALTER TABLE public.credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners and staff read credits"
  ON public.credits
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = credits.business_id AND (b.owner_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.business_members bm WHERE bm.business_id = b.id AND bm.user_id = auth.uid()
      ))
    )
  );

-- 6. Reseed settings.plan_features as the full matrix
UPDATE public.settings
SET plan_features = '{
  "free": {
    "photo_limit": 3,
    "can_reply": false,
    "review_stand": false,
    "widget_tabs": 1,
    "widget_branding_removable": false,
    "widget_domains": 0,
    "public_roadmap": false,
    "jobs": false,
    "featured_jobs_days": 0,
    "review_insights": false,
    "search_boost": false,
    "ad_discount_pct": 0,
    "featured_business_included": false,
    "launch_credits_per_year": 0,
    "audit_credits_per_year": 0,
    "sale_discount_pct": 0,
    "max_branches": 0,
    "staff_logins": 0,
    "showcase_layouts": 1,
    "showcase_count": 3,
    "showcase_max_picks": 3
  },
  "basic": {
    "photo_limit": 6,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": 2,
    "widget_branding_removable": false,
    "widget_domains": 0,
    "public_roadmap": false,
    "jobs": true,
    "featured_jobs_days": 0,
    "review_insights": false,
    "search_boost": false,
    "ad_discount_pct": 0,
    "featured_business_included": false,
    "launch_credits_per_year": 0,
    "audit_credits_per_year": 0,
    "sale_discount_pct": 0,
    "max_branches": 0,
    "staff_logins": 0,
    "showcase_layouts": 1,
    "showcase_count": 6,
    "showcase_max_picks": 6
  },
  "pro": {
    "photo_limit": 12,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": 4,
    "widget_branding_removable": true,
    "widget_domains": 1,
    "public_roadmap": true,
    "jobs": true,
    "featured_jobs_days": 7,
    "review_insights": true,
    "search_boost": true,
    "ad_discount_pct": 20,
    "featured_business_included": false,
    "launch_credits_per_year": 0,
    "audit_credits_per_year": 0,
    "sale_discount_pct": 0,
    "max_branches": 1,
    "staff_logins": 1,
    "showcase_layouts": 3,
    "showcase_count": 12,
    "showcase_max_picks": 9
  },
  "premium": {
    "photo_limit": 24,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": 8,
    "widget_branding_removable": true,
    "widget_domains": 5,
    "public_roadmap": true,
    "jobs": true,
    "featured_jobs_days": 14,
    "review_insights": true,
    "search_boost": true,
    "ad_discount_pct": 20,
    "featured_business_included": true,
    "launch_credits_per_year": 1,
    "audit_credits_per_year": 1,
    "sale_discount_pct": 50,
    "max_branches": 3,
    "staff_logins": 3,
    "showcase_layouts": 6,
    "showcase_count": 24,
    "showcase_max_picks": 12
  }
}'::jsonb
WHERE id = 1;