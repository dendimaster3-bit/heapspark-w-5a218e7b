-- Phase 4B: Review showcase (Trustpilot TrustBox-style embed)
-- Tables: review_showcases, review_showcase_items, showcase_events

CREATE TABLE IF NOT EXISTS public.review_showcases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  layout text NOT NULL DEFAULT 'badge' CHECK (layout IN ('badge','carousel','grid','list')),
  theme text NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark','light')),
  accent text,
  selection_mode text NOT NULL DEFAULT 'hand' CHECK (selection_mode IN ('hand','auto')),
  auto_min_stars int NOT NULL DEFAULT 4 CHECK (auto_min_stars BETWEEN 1 AND 5),
  auto_count int NOT NULL DEFAULT 5 CHECK (auto_count BETWEEN 1 AND 50),
  show_replies boolean NOT NULL DEFAULT true,
  allowed_domains text[] NOT NULL DEFAULT '{}',
  views int NOT NULL DEFAULT 0,
  clicks int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.review_showcase_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  showcase_id uuid NOT NULL REFERENCES public.review_showcases(id) ON DELETE CASCADE,
  review_id uuid NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (showcase_id, review_id)
);

CREATE TABLE IF NOT EXISTS public.showcase_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  showcase_id uuid NOT NULL REFERENCES public.review_showcases(id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('view','click')),
  event_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- One view and one click per visitor per showcase per day
CREATE UNIQUE INDEX IF NOT EXISTS showcase_events_visitor_day_unique
  ON public.showcase_events (showcase_id, visitor_id, kind, event_date);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.review_showcases TO authenticated;
GRANT ALL ON public.review_showcases TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.review_showcase_items TO authenticated;
GRANT ALL ON public.review_showcase_items TO service_role;
GRANT INSERT ON public.showcase_events TO authenticated;
GRANT ALL ON public.showcase_events TO service_role;

ALTER TABLE public.review_showcases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_showcase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.showcase_events ENABLE ROW LEVEL SECURITY;

-- Owners can manage showcases for businesses they own
CREATE POLICY "Owners manage showcases"
  ON public.review_showcases
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = review_showcases.business_id
        AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = review_showcases.business_id
        AND b.owner_id = auth.uid()
    )
  );

CREATE POLICY "Owners manage showcase items"
  ON public.review_showcase_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.review_showcases sc
      JOIN public.businesses b ON b.id = sc.business_id
      WHERE sc.id = review_showcase_items.showcase_id
        AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.review_showcases sc
      JOIN public.businesses b ON b.id = sc.business_id
      WHERE sc.id = review_showcase_items.showcase_id
        AND b.owner_id = auth.uid()
    )
  );

-- Events: anyone authenticated can insert
CREATE POLICY "Anyone can log showcase events"
  ON public.showcase_events
  FOR INSERT TO authenticated WITH CHECK (true);

-- updated_at trigger for showcases
CREATE OR REPLACE FUNCTION public.touch_showcase_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS review_showcases_touch_updated_at ON public.review_showcases;
CREATE TRIGGER review_showcases_touch_updated_at
  BEFORE UPDATE ON public.review_showcases
  FOR EACH ROW EXECUTE FUNCTION public.touch_showcase_updated_at();