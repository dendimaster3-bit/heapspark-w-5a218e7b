-- Phase 4 update: every plan (including Free) gets the feedback widget with all four tabs
-- and the Feedback board. Free and Spark: 1 own domain, branding always shown, no roadmap.
-- Blaze: unlimited domains, branding removable, public roadmap.
-- This updates the plan_features JSON in settings (id=1) to match the new rules.

UPDATE public.settings
SET plan_features = jsonb_build_object(
  'free', jsonb_build_object(
    'photo_limit',          3,
    'can_reply',            false,
    'review_stand',          false,
    'widget_tabs',           4,
    'widget_branding_removable', false,
    'widget_domains',         1,
    'public_roadmap',        false,
    'jobs',                  false,
    'featured_jobs_days',    0,
    'review_insights',       false,
    'search_boost',          false,
    'ad_discount_pct',       0,
    'featured_business_included', false,
    'launch_credits_per_year', 0,
    'audit_credits_per_year',  0,
    'sale_discount_pct',     0,
    'staff_logins',           0,
    'showcase_layouts',       1,
    'showcase_count',         3,
    'showcase_max_picks',     3
  ),
  'spark', jsonb_build_object(
    'photo_limit',            6,
    'can_reply',              true,
    'review_stand',            true,
    'widget_tabs',             4,
    'widget_branding_removable', false,
    'widget_domains',           1,
    'public_roadmap',          false,
    'jobs',                    true,
    'featured_jobs_days',      0,
    'review_insights',         false,
    'search_boost',            false,
    'ad_discount_pct',         0,
    'featured_business_included', false,
    'launch_credits_per_year', 0,
    'audit_credits_per_year',  0,
    'sale_discount_pct',       0,
    'staff_logins',             1,
    'showcase_layouts',         2,
    'showcase_count',           6,
    'showcase_max_picks',      10
  ),
  'blaze', jsonb_build_object(
    'photo_limit',            null,
    'can_reply',              true,
    'review_stand',            true,
    'widget_tabs',            null,
    'widget_branding_removable', true,
    'widget_domains',           null,
    'public_roadmap',          true,
    'jobs',                    true,
    'featured_jobs_days',     14,
    'review_insights',         true,
    'search_boost',            true,
    'ad_discount_pct',         20,
    'featured_business_included', true,
    'launch_credits_per_year', 1,
    'audit_credits_per_year', 1,
    'sale_discount_pct',       50,
    'staff_logins',             null,
    'showcase_layouts',         6,
    'showcase_count',           5,
    'showcase_max_picks',      null
  )
)
WHERE id = 1;