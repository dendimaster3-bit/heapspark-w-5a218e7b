-- Phase 4B: Review Showcase (TrustBox-style embeddable widget)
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
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (showcase_id, visitor_id, kind, event_date)
);

CREATE INDEX IF NOT EXISTS idx_showcase_items_showcase ON public.review_showcase_items(showcase_id);
CREATE INDEX IF NOT EXISTS idx_showcase_items_review ON public.review_showcase_items(review_id);
CREATE INDEX IF NOT EXISTS idx_showcase_events_showcase ON public.showcase_events(showcase_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.review_showcases TO authenticated;
GRANT SELECT ON public.review_showcases TO anon;
GRANT ALL ON public.review_showcases TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.review_showcase_items TO authenticated;
GRANT SELECT ON public.review_showcase_items TO anon;
GRANT ALL ON public.review_showcase_items TO service_role;

GRANT ALL ON public.showcase_events TO service_role;

ALTER TABLE public.review_showcases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_showcase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.showcase_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read own showcases" ON public.review_showcases
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = review_showcases.business_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Owners insert own showcases" ON public.review_showcases
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Owners update own showcases" ON public.review_showcases
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = review_showcases.business_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Owners delete own showcases" ON public.review_showcases
  FOR DELETE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = review_showcases.business_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Public read showcases" ON public.review_showcases
  FOR SELECT TO anon USING (true);

CREATE POLICY "Owners read own showcase items" ON public.review_showcase_items
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.review_showcases sc
            JOIN public.businesses b ON b.id = sc.business_id
            WHERE sc.id = showcase_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Owners insert own showcase items" ON public.review_showcase_items
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.review_showcases sc
            JOIN public.businesses b ON b.id = sc.business_id
            WHERE sc.id = showcase_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Owners update own showcase items" ON public.review_showcase_items
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.review_showcases sc
            JOIN public.businesses b ON b.id = sc.business_id
            WHERE sc.id = showcase_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Owners delete own showcase items" ON public.review_showcase_items
  FOR DELETE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.review_showcases sc
            JOIN public.businesses b ON b.id = sc.business_id
            WHERE sc.id = showcase_id AND b.owner_id = auth.uid())
  );
CREATE POLICY "Public read showcase items" ON public.review_showcase_items
  FOR SELECT TO anon USING (true);

CREATE OR REPLACE FUNCTION public.drop_showcase_items_on_hide()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'hidden' AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    DELETE FROM public.review_showcase_items WHERE review_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_drop_showcase_items ON public.reviews;
CREATE TRIGGER trg_drop_showcase_items
  AFTER UPDATE OF status ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.drop_showcase_items_on_hide();

REVOKE ALL ON FUNCTION public.drop_showcase_items_on_hide() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.drop_showcase_items_on_hide() FROM anon;
REVOKE ALL ON FUNCTION public.drop_showcase_items_on_hide() FROM authenticated;

DO $$
DECLARE pf jsonb;
BEGIN
  SELECT COALESCE(plan_features, '{}'::jsonb) INTO pf FROM public.settings WHERE id = 1;
  IF pf = '{}'::jsonb THEN
    pf := '{"free":{},"basic":{},"pro":{},"premium":{}}'::jsonb;
  END IF;
  pf := jsonb_set(pf, '{free,showcase_layouts}', '1'::jsonb);
  pf := jsonb_set(pf, '{free,showcase_count}', '1'::jsonb);
  pf := jsonb_set(pf, '{free,showcase_max_picks}', '10'::jsonb);
  pf := jsonb_set(pf, '{basic,showcase_layouts}', '2'::jsonb);
  pf := jsonb_set(pf, '{basic,showcase_count}', '1'::jsonb);
  pf := jsonb_set(pf, '{basic,showcase_max_picks}', '10'::jsonb);
  pf := jsonb_set(pf, '{pro,showcase_layouts}', '4'::jsonb);
  pf := jsonb_set(pf, '{pro,showcase_count}', '5'::jsonb);
  pf := jsonb_set(pf, '{pro,showcase_max_picks}', '999999'::jsonb);
  pf := jsonb_set(pf, '{premium,showcase_layouts}', '4'::jsonb);
  pf := jsonb_set(pf, '{premium,showcase_count}', '5'::jsonb);
  pf := jsonb_set(pf, '{premium,showcase_max_picks}', '999999'::jsonb);
  UPDATE public.settings SET plan_features = pf WHERE id = 1;
END $$;