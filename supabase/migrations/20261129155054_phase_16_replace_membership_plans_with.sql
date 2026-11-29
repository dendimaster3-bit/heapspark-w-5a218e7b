-- ── Phase 16: plans table ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  price_yearly integer NOT NULL DEFAULT 0,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ── subscriptions table ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  plan_slug text NOT NULL,
  amount_rs integer NOT NULL DEFAULT 0,
  starts_at timestamptz,
  renews_at timestamptz,
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending','active','expired','cancelled')
  ),
  payment_ref text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_business ON public.subscriptions(business_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);

-- ── legacy flags on profiles ───────────────────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS legacy_plan boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS legacy_plan_name text;

-- ── new setting: spark_covers_all_businesses ───────────────────────
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS spark_covers_all_businesses boolean NOT NULL DEFAULT true;

-- ── grants ─────────────────────────────────────────────────────────
GRANT SELECT ON public.plans TO authenticated;
GRANT SELECT ON public.plans TO anon;
GRANT ALL ON public.plans TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;

-- ── seed default plans ─────────────────────────────────────────────
INSERT INTO public.plans (slug, name, price_yearly, features, sort_order, is_active) VALUES
(
  'spark',
  'Spark',
  500,
  '{
    "photo_limit": null,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": 4,
    "widget_branding_removable": false,
    "widget_domains": 1,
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
    "staff_logins": 1,
    "showcase_layouts": 2,
    "showcase_count": 6,
    "showcase_max_picks": 10,
    "business_limit": null,
    "job_postings": null,
    "sale_listings": null,
    "launches": null,
    "smart_website_included": false,
    "directory_profile": true,
    "direct_enquiries": true,
    "seo_friendly_profile": true,
    "free_launchpad_submissions": true
  }'::jsonb,
  1,
  true
),
(
  'blaze',
  'Blaze',
  4500,
  '{
    "photo_limit": null,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": null,
    "widget_branding_removable": true,
    "widget_domains": null,
    "public_roadmap": true,
    "jobs": true,
    "featured_jobs_days": 14,
    "review_insights": true,
    "search_boost": true,
    "ad_discount_pct": 20,
    "featured_business_included": true,
    "launch_credits_per_year": 12,
    "audit_credits_per_year": 12,
    "sale_discount_pct": 50,
    "staff_logins": null,
    "showcase_layouts": 6,
    "showcase_count": 5,
    "showcase_max_picks": null,
    "business_limit": null,
    "job_postings": null,
    "sale_listings": null,
    "launches": null,
    "smart_website_included": true,
    "directory_profile": true,
    "direct_enquiries": true,
    "seo_friendly_profile": true,
    "free_launchpad_submissions": true
  }'::jsonb,
  2,
  true
),
(
  'smart_website',
  'Smart Website',
  5000,
  '{
    "photo_limit": 0,
    "can_reply": false,
    "review_stand": false,
    "widget_tabs": 0,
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
    "staff_logins": 0,
    "showcase_layouts": 0,
    "showcase_count": 0,
    "showcase_max_picks": 0,
    "business_limit": 0,
    "job_postings": 0,
    "sale_listings": 0,
    "launches": 0,
    "smart_website_included": true,
    "directory_profile": false,
    "direct_enquiries": false,
    "seo_friendly_profile": false,
    "free_launchpad_submissions": false
  }'::jsonb,
  3,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  price_yearly = EXCLUDED.price_yearly,
  features = EXCLUDED.features,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;

-- ── migrate current paying members to legacy ───────────────────────
-- Every user who owns a business with an active (non-free) membership
-- is marked as a legacy member with their current plan name preserved.
UPDATE public.profiles
SET legacy_plan = true,
    legacy_plan_name = m.plan
FROM (
  SELECT DISTINCT b.owner_id, mem.plan
  FROM public.businesses b
  JOIN public.memberships mem ON mem.business_id = b.id
  WHERE mem.status = 'active'
    AND mem.plan IN ('spark', 'blaze', 'basic', 'pro', 'premium')
    AND b.owner_id IS NOT NULL
) AS m
WHERE profiles.id = m.owner_id;

-- ── RLS policies ───────────────────────────────────────────────────
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Plans are publicly readable" ON public.plans;
CREATE POLICY "Plans are publicly readable" ON public.plans
  FOR SELECT TO anon, authenticated USING (is_active = true);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own subscriptions" ON public.subscriptions;
CREATE POLICY "Users read own subscriptions" ON public.subscriptions
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users insert own subscriptions" ON public.subscriptions;
CREATE POLICY "Users insert own subscriptions" ON public.subscriptions
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users update own subscriptions" ON public.subscriptions;
CREATE POLICY "Users update own subscriptions" ON public.subscriptions
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Service role bypasses RLS (has ALL grant), used for activation.