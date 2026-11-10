-- ============================================================
-- Phase 3: reviews + review_reports (tables, RLS, triggers)
-- ============================================================

-- ── reviews ───────────────────────────────────────────────
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  author_avatar_url text,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text NOT NULL,
  body text NOT NULL,
  photos text[] NOT NULL DEFAULT '{}',
  source text NOT NULL DEFAULT 'profile',
  reply text,
  reply_at timestamptz,
  reply_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'visible',
  report_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, user_id)
);

CREATE INDEX reviews_business_idx ON public.reviews (business_id);
CREATE INDEX reviews_user_idx ON public.reviews (user_id);
CREATE INDEX reviews_status_idx ON public.reviews (status);

GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Public can read visible reviews
CREATE POLICY "reviews public read" ON public.reviews
  FOR SELECT TO anon USING (status = 'visible');

-- Authenticated can read visible reviews + their own (any status)
CREATE POLICY "reviews auth read" ON public.reviews
  FOR SELECT TO authenticated USING (status = 'visible' OR user_id = auth.uid());

-- Authors can insert their own review
CREATE POLICY "reviews author insert" ON public.reviews
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Authors can update/delete their own review
CREATE POLICY "reviews author update" ON public.reviews
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "reviews author delete" ON public.reviews
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- ── review_reports ─────────────────────────────────────────
CREATE TABLE public.review_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  reporter_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (review_id, reporter_user_id)
);

CREATE INDEX review_reports_review_idx ON public.review_reports (review_id);

GRANT SELECT, INSERT ON public.review_reports TO authenticated;
GRANT ALL ON public.review_reports TO service_role;

ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "review_reports self read" ON public.review_reports
  FOR SELECT TO authenticated USING (reporter_user_id = auth.uid());

CREATE POLICY "review_reports self insert" ON public.review_reports
  FOR INSERT TO authenticated WITH CHECK (reporter_user_id = auth.uid());

-- ── Trigger 1: keep businesses.rating + review_count in sync ──
CREATE OR REPLACE FUNCTION public.update_business_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  avg_rating numeric;
  cnt int;
BEGIN
  SELECT COALESCE(AVG(rating), 0), COUNT(*)
  INTO avg_rating, cnt
  FROM public.reviews
  WHERE business_id = COALESCE(NEW.business_id, OLD.business_id)
    AND status = 'visible';

  UPDATE public.businesses
  SET rating = ROUND(avg_rating, 1),
      review_count = cnt,
      updated_at = now()
  WHERE id = COALESCE(NEW.business_id, OLD.business_id);

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_update_business_rating
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_business_rating();

-- ── Trigger 2: protect review content from owner edits ──
-- Only the author (user_id = auth.uid()) may change rating/title/body/photos/author_name.
-- Owners replying use a separate server fn (admin client) so this guard protects direct UPDATEs.
CREATE OR REPLACE FUNCTION public.protect_review_body()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If the updater is NOT the review author, preserve content fields.
  IF auth.uid() IS NULL OR auth.uid() <> NEW.user_id THEN
    NEW.rating := OLD.rating;
    NEW.title := OLD.title;
    NEW.body := OLD.body;
    NEW.photos := OLD.photos;
    NEW.author_name := OLD.author_name;
    NEW.user_id := OLD.user_id;
    NEW.source := OLD.source;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_review_body
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.protect_review_body();

-- ── Trigger 3: auto-hide reviews with 3+ reports ──
CREATE OR REPLACE FUNCTION public.handle_review_report()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_count int;
BEGIN
  SELECT COUNT(*) INTO new_count
  FROM public.review_reports
  WHERE review_id = NEW.review_id;

  UPDATE public.reviews
  SET report_count = new_count,
      status = CASE WHEN new_count >= 3 THEN 'hidden' ELSE status END
  WHERE id = NEW.review_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_handle_review_report
  AFTER INSERT ON public.review_reports
  FOR EACH ROW EXECUTE FUNCTION public.handle_review_report();

-- Revoke EXECUTE on the SECURITY DEFINER helpers from anon/authenticated per security advisor.
-- They are invoked only by triggers (server-side), not via the REST RPC API.
REVOKE EXECUTE ON FUNCTION public.update_business_rating() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.protect_review_body() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_review_report() FROM PUBLIC;