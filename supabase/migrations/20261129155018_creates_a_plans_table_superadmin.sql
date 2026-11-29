-- ── Phase: plans table (superadmin-editable yearly plans) ──
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  price_yearly numeric NOT NULL DEFAULT 0,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.plans TO anon;
GRANT SELECT ON public.plans TO authenticated;
GRANT ALL ON public.plans TO service_role;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Plans are publicly readable" ON public.plans
  FOR SELECT TO anon, authenticated USING (true);

-- ── Subscriptions table (per-user or per-business) ──
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  business_id uuid,
  plan_slug text NOT NULL,
  amount_rs numeric NOT NULL DEFAULT 0,
  starts_at timestamptz,
  renews_at timestamptz,
  status text NOT NULL DEFAULT 'pending',
  payment_ref text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own subscriptions" ON public.subscriptions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own subscriptions" ON public.subscriptions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own subscriptions" ON public.subscriptions
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- ── legacy_plan columns on profiles ──
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS legacy_plan boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS legacy_plan_name text;

-- ── spark_covers_all_businesses setting ──
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS spark_covers_all_businesses boolean NOT NULL DEFAULT true;

-- ── Seed the three plans ──
INSERT INTO public.plans (slug, name, price_yearly, features, sort_order, is_active) VALUES
  (
    'spark',
    'Spark',
    500,
    jsonb_build_object(
      'photo_limit', 'unlimited',
      'can_reply', true,
      'review_stand', true,
      'widget_tabsns', 4,
      'widget_branding_removable', false,
      'widget_domains', 1,
      'public_roadmap', false,
      'jobs', true,
      'featured_jobs_days', 0,
      'review_insights', false,
      'search_boost', false,
      'ad_discount_pct', 0,
      'featured_business_included', false,
      'launch_credits_per_year', 0,
      'audit_credits_per_year', 0,
      'sale_discount_pct', 0,
      'staff_logins', 1,
      'showcase_layouts', 2,
      'showcase_count', 6,
      'showcase_max_picks', 10,
      'business_limit', 'unlimited',
      'job_postings', 'unlimited',
      'sale_listings', 'unlimited',
      'launches', 'unlimited',
      'smart_website_included', false,
      'directory_profile', true,
      'direct_enquiries', true,
      'seo_friendly_profile', true,
      'free_launchpad_submissions', true
    ),
    1,
    true
  ),
  (
    'blaze',
    'Blaze',
    4500,
    jsonb_build_object(
      'photo_limit', 'unlimited',
      'can_reply', true,
      'review_stand', true,
      'widget_tabns', 'unlimited',
      'widget_branding_removable', true,
      'widget_domains', 'unlimited',
      'public_roadmap', true,
      'jobs', true,
      'featured_jobs_days', 14,
      'review_insights', true,
      'search_boost', true,
      'ad_discount_pct', 20,
      'featured_business_included', true,
      'launch_credits_per_year', 12,
      'audit_credits_per_year', 12,
      'sale_discount_pct', 50,
      'staff_logins', 'unlimited',
      'showcase_layouts', 6,
      'showcase_count', 5,
      'showcase_max_picks', 'unlimited',
      'business_limit', 'unlimited',
      'job_postings', 'unlimited',
      'sale_listings', 'unlimited',
      'launches', 'unlimited',
      'smart_website_included', true,
      'directory_profile', true,
      'direct_enquiries', true,
      'seo_friendly_profile', true,
      'free_launchpad_submissions', true
    ),
    2,
    true
  ),
  (
    'smart_website',
    'Smart Website',
    5000,
    jsonb_build_object(
      'smart_website_included', true,
      'directory_profile', false,
      'can_reply', false,
      'review_stand', false
    ),
    3,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  price_yearly = EXCLUDED.price_yearly,
  features = EXCLUDED.features,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- ── Set legacy_plan = true for every current paying member ──
-- A "paying member" = a user who owns a business with an active or pending
-- membership that is not 'free'. We keep their plan name for reference.
UPDATE public.profiles p
  SET legacy_plan = true,
      legacy_plan_name = sub.legacy_plan_name
  FROM (
    SELECT DISTINCT ON (b.owner_id)
      b.owner_id,
      CASE
        WHEN m.plan IN ('spark', 'basic') THEN 'spark'
        WHEN m.plan IN ('blaze', 'pro', 'premium') THEN 'blaze'
        ELSE m.plan
      END AS legacy_plan_name
    FROM public.businesses b
    JOIN public.memberships m ON m.business_id = b.id
    WHERE b.owner_id IS NOT NULL
      AND m.plan <> 'free'
      AND m.status IN ('active', 'pending')
    ORDER BY b.owner_id, m.created_at DESC
  ) sub
  WHERE p.id = sub.owner_id;