-- Update Spark plan job_postings from 10 to 1 (monthly limit).
-- Stored in settings.plan_features JSON. Blaze stays null (unlimited).
UPDATE public.settings
SET plan_features = jsonb_set(
  COALESCE(plan_features, '{}'::jsonb),
  '{spark,job_postings}',
  '1'::jsonb
)
WHERE id = 1;