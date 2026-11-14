UPDATE public.settings
SET plan_features = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        COALESCE(plan_features, '{}'::jsonb),
        '{blaze,job_postings}', 'null'::jsonb, true
      ),
      '{blaze,sale_listings}', 'null'::jsonb, true
    ),
    '{blaze,launches}', 'null'::jsonb, true
  ),
  '{blaze,smart_website_included}', 'true'::jsonb, true
)
WHERE id = 1;