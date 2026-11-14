-- Add business_limit to plan_features JSON in settings.
-- free: 1, spark: 1, blaze: null (unlimited businesses).
UPDATE public.settings
SET plan_features = jsonb_set(
  COALESCE(plan_features, '{}'::jsonb),
  '{free,business_limit}',
  '1'::jsonb
)
WHERE id = 1;

UPDATE public.settings
SET plan_features = jsonb_set(
  COALESCE(plan_features, '{}'::jsonb),
  '{spark,business_limit}',
  '1'::jsonb
)
WHERE id = 1;

UPDATE public.settings
SET plan_features = jsonb_set(
  COALESCE(plan_features, '{}'::jsonb),
  '{blaze,business_limit}',
  'null'::jsonb
)
WHERE id = 1;