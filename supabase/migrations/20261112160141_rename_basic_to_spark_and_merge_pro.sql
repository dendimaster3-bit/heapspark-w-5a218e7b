-- Phase 2C v2: consolidate 4 plans (Free, Basic, Pro, Premium) into 3 (Free, Spark, Blaze).
-- Spark = renamed Basic (keep founding badge + locked price).
-- Blaze = merged Pro + Premium (keep the price each existing member pays today via locked_price_rs).

-- 1. Add new settings price columns: spark_* and blaze_*. Seed from existing basic_* and premium_*.
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS spark_monthly_rs numeric DEFAULT 250,
  ADD COLUMN IF NOT EXISTS spark_annual_rs numeric DEFAULT 2500,
  ADD COLUMN IF NOT EXISTS blaze_monthly_rs numeric DEFAULT 1500,
  ADD COLUMN IF NOT EXISTS blaze_annual_rs numeric DEFAULT 15000;

-- Copy existing values over so admins don't lose custom pricing.
UPDATE public.settings
SET
  spark_monthly_rs  = COALESCE(spark_monthly_rs, basic_monthly_rs, 250),
  spark_annual_rs   = COALESCE(spark_annual_rs, basic_annual_rs, 2500),
  blaze_monthly_rs = COALESCE(blaze_monthly_rs, premium_monthly_rs, 1500),
  blaze_annual_rs   = COALESCE(blaze_annual_rs, premium_annual_rs, 15000)
WHERE id = 1;

-- 2. Migrate memberships: basic → spark, pro/premium → blaze.
--    Existing Pro and Premium members keep the price they pay today:
--    set locked_price_rs + locked_billing_cycle so renewals charge the same amount.
UPDATE public.memberships
SET plan = 'spark'
WHERE plan = 'basic';

UPDATE public.memberships
SET
  plan = 'blaze',
  locked_price_rs     = COALESCE(locked_price_rs, amount_rs),
  locked_billing_cycle = COALESCE(locked_billing_cycle, billing_cycle)
WHERE plan IN ('pro', 'premium');

-- 3. Drop the old branch columns from businesses (branches are removed entirely).
ALTER TABLE public.businesses
  DROP COLUMN IF EXISTS parent_id,
  DROP COLUMN IF EXISTS max_branches;

-- 4. Update plan_features JSON in settings: free / spark / blaze.
--    Blaze = everything unlimited (null = unlimited, shown as "Unlimited").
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
    "staff_logins": 0,
    "showcase_layouts": 1,
    "showcase_count": 3,
    "showcase_max_picks": 3
  },
  "spark": {
    "photo_limit": 6,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": 2,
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
    "showcase_max_picks": 10
  },
  "blaze": {
    "photo_limit": null,
    "can_reply": true,
    "review_stand": true,
    "widget_tabs": 4,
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
    "staff_logins": null,
    "showcase_layouts": 6,
    "showcase_count": 5,
    "showcase_max_picks": null
  }
}'::jsonb
WHERE id = 1;