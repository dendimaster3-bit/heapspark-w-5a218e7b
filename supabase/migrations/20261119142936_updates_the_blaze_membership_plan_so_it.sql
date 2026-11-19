-- Blaze plan: 1 audit/month and 1 launch/month (12 per year) instead of unlimited.
-- Updates the stored plan_features JSON in settings (id=1).

UPDATE settings
SET plan_features = jsonb_set(
  jsonb_set(
    COALESCE(plan_features, '{}'::jsonb),
    '{blaze,launch_credits_per_year}',
    '12'::jsonb
  ),
  '{blaze,audit_credits_per_year}',
  '12'::jsonb
)
WHERE id = 1;

-- If no settings row exists yet, insert a minimal one with the Blaze defaults.
INSERT INTO settings (id, plan_features)
SELECT 1, jsonb_build_object(
  'blaze', jsonb_build_object(
    'launch_credits_per_year', 12,
    'audit_credits_per_year', 12
  )
)
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE id = 1);