UPDATE public.settings
SET plan_features = jsonb_set(
  jsonb_set(
    COALESCE(plan_features, '{}'::jsonb),
    '{blaze,launch_credits_per_year}', 'null'::jsonb, true
  ),
  '{blaze,audit_credits_per_year}', 'null'::jsonb, true
)
WHERE id = 1;