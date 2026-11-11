ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS stats_business_threshold integer NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS stats_review_threshold integer NOT NULL DEFAULT 250;

GRANT SELECT ON public.settings TO anon;
GRANT SELECT ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;