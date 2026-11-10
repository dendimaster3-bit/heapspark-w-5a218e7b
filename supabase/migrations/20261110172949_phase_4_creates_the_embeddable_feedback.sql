-- Phase 4: Embeddable feedback widget (Feedbask-style)
-- Tables: widget_settings, feedback_items, feedback_comments, feedback_votes, widget_submissions

-- ── widget_settings ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.widget_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  public_key text NOT NULL UNIQUE,
  enabled boolean NOT NULL DEFAULT true,
  position text NOT NULL DEFAULT 'bottom-right'
    CHECK (position IN ('bottom-right','bottom-left','top-right','top-left')),
  accent text,
  label text NOT NULL DEFAULT 'Feedback',
  tabs text[] NOT NULL DEFAULT '{report_issue,request_feature,share_feedback,leave_review}',
  show_branding boolean NOT NULL DEFAULT true,
  allowed_domains text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id)
);

GRANT SELECT ON public.widget_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.widget_settings TO service_role;

ALTER TABLE public.widget_settings ENABLE ROW LEVEL SECURITY;

-- Public can read a widget config by public_key (needed for the embed to fetch config).
DROP POLICY IF EXISTS "widget_settings public read by key" ON public.widget_settings;
CREATE POLICY "widget_settings public read by key" ON public.widget_settings
  FOR SELECT TO anon, authenticated USING (true);

-- Owner of the business can manage their widget settings.
DROP POLICY IF EXISTS "widget_settings owner manage" ON public.widget_settings;
CREATE POLICY "widget_settings owner manage" ON public.widget_settings
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = widget_settings.business_id AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = widget_settings.business_id AND b.owner_id = auth.uid()
    )
  );

-- ── feedback_items ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.feedback_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('report_issue','request_feature','share_feedback')),
  title text NOT NULL,
  body text,
  page_url text,
  screenshot_url text,
  submitter_ip inet,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  email text,
  author_name text,
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new','planned','in_progress','done','declined')),
  vote_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS feedback_items_business_id_idx ON public.feedback_items(business_id);
CREATE INDEX IF NOT EXISTS feedback_items_user_id_idx ON public.feedback_items(user_id);
CREATE INDEX IF NOT EXISTS feedback_items_status_idx ON public.feedback_items(status);

GRANT SELECT, INSERT ON public.feedback_items TO authenticated;
GRANT SELECT, INSERT ON public.feedback_items TO anon;
GRANT ALL ON public.feedback_items TO service_role;

ALTER TABLE public.feedback_items ENABLE ROW LEVEL SECURITY;

-- Public roadmap: anon + authenticated can read planned/in_progress/done items.
DROP POLICY IF EXISTS "feedback_items public roadmap read" ON public.feedback_items;
CREATE POLICY "feedback_items public roadmap read" ON public.feedback_items
  FOR SELECT TO anon, authenticated
  USING (status IN ('planned','in_progress','done'));

-- Authenticated users can read their own submitted items.
DROP POLICY IF EXISTS "feedback_items author read" ON public.feedback_items;
CREATE POLICY "feedback_items author read" ON public.feedback_items
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Business owners can read all feedback for businesses they own.
DROP POLICY IF EXISTS "feedback_items owner read" ON public.feedback_items;
CREATE POLICY "feedback_items owner read" ON public.feedback_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = feedback_items.business_id AND b.owner_id = auth.uid()
    )
  );

-- Authenticated users can insert their own feedback (user_id = self).
DROP POLICY IF EXISTS "feedback_items author insert" ON public.feedback_items;
CREATE POLICY "feedback_items author insert" ON public.feedback_items
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Owners can update status of feedback for their businesses.
DROP POLICY IF EXISTS "feedback_items owner update" ON public.feedback_items;
CREATE POLICY "feedback_items owner update" ON public.feedback_items
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = feedback_items.business_id AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = feedback_items.business_id AND b.owner_id = auth.uid()
    )
  );

-- Authors can update their own item (e.g. edit body).
DROP POLICY IF EXISTS "feedback_items author update" ON public.feedback_items;
CREATE POLICY "feedback_items author update" ON public.feedback_items
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ── feedback_comments ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.feedback_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feedback_item_id uuid NOT NULL REFERENCES public.feedback_items(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name text,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS feedback_comments_item_idx ON public.feedback_comments(feedback_item_id);

GRANT SELECT, INSERT ON public.feedback_comments TO authenticated;
GRANT SELECT ON public.feedback_comments TO anon;
GRANT ALL ON public.feedback_comments TO service_role;

ALTER TABLE public.feedback_comments ENABLE ROW LEVEL SECURITY;

-- Comments on public roadmap items are readable by everyone.
DROP POLICY IF EXISTS "feedback_comments public read" ON public.feedback_comments;
CREATE POLICY "feedback_comments public read" ON public.feedback_comments
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.feedback_items fi
      WHERE fi.id = feedback_comments.feedback_item_id
        AND fi.status IN ('planned','in_progress','done')
    )
  );

-- Authors can read their own comments.
DROP POLICY IF EXISTS "feedback_comments author read" ON public.feedback_comments;
CREATE POLICY "feedback_comments author read" ON public.feedback_comments
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Business owners can read all comments on their feedback items.
DROP POLICY IF EXISTS "feedback_comments owner read" ON public.feedback_comments;
CREATE POLICY "feedback_comments owner read" ON public.feedback_comments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.feedback_items fi
      JOIN public.businesses b ON b.id = fi.business_id
      WHERE fi.id = feedback_comments.feedback_item_id AND b.owner_id = auth.uid()
    )
  );

-- Authenticated users can comment on public roadmap items.
DROP POLICY IF EXISTS "feedback_comments author insert" ON public.feedback_comments;
CREATE POLICY "feedback_comments author insert" ON public.feedback_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.feedback_items fi
      WHERE fi.id = feedback_comments.feedback_item_id
        AND fi.status IN ('planned','in_progress','done')
    )
  );

-- ── feedback_votes ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.feedback_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feedback_item_id uuid NOT NULL REFERENCES public.feedback_items(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (feedback_item_id, user_id)
);

CREATE INDEX IF NOT EXISTS feedback_votes_item_idx ON public.feedback_votes(feedback_item_id);

GRANT SELECT, INSERT, DELETE ON public.feedback_votes TO authenticated;
GRANT ALL ON public.feedback_votes TO service_role;

ALTER TABLE public.feedback_votes ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can see who voted (for roadmap display).
DROP POLICY IF EXISTS "feedback_votes read" ON public.feedback_votes;
CREATE POLICY "feedback_votes read" ON public.feedback_votes
  FOR SELECT TO authenticated USING (true);

-- Users can vote (only once — unique constraint enforces).
DROP POLICY IF EXISTS "feedback_votes insert" ON public.feedback_votes;
CREATE POLICY "feedback_votes insert" ON public.feedback_votes
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Users can remove their own vote.
DROP POLICY IF EXISTS "feedback_votes delete own" ON public.feedback_votes;
CREATE POLICY "feedback_votes delete own" ON public.feedback_votes
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- ── widget_submissions (rate-limit log) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.widget_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_key text NOT NULL,
  ip inet,
  kind text NOT NULL CHECK (kind IN ('feedback','review')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS widget_submissions_key_ip_time_idx
  ON public.widget_submissions(public_key, ip, created_at);

GRANT ALL ON public.widget_submissions TO service_role;
ALTER TABLE public.widget_submissions ENABLE ROW LEVEL SECURITY;

-- ── Triggers ──────────────────────────────────────────────────────────────

-- feedback_items.updated_at
CREATE OR REPLACE FUNCTION public.tg_feedback_items_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS feedback_items_updated_at ON public.feedback_items;
CREATE TRIGGER feedback_items_updated_at
  BEFORE UPDATE ON public.feedback_items
  FOR EACH ROW EXECUTE FUNCTION public.tg_feedback_items_updated_at();

-- widget_settings.updated_at
CREATE OR REPLACE FUNCTION public.tg_widget_settings_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS widget_settings_updated_at ON public.widget_settings;
CREATE TRIGGER widget_settings_updated_at
  BEFORE UPDATE ON public.widget_settings
  FOR EACH ROW EXECUTE FUNCTION public.tg_widget_settings_updated_at();

-- vote_count maintenance on feedback_items
CREATE OR REPLACE FUNCTION public.tg_feedback_vote_count()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.feedback_items
      SET vote_count = vote_count + 1
      WHERE id = NEW.feedback_item_id;
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.feedback_items
      SET vote_count = GREATEST(vote_count - 1, 0)
      WHERE id = OLD.feedback_item_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS feedback_votes_insert ON public.feedback_votes;
CREATE TRIGGER feedback_votes_insert
  AFTER INSERT ON public.feedback_votes
  FOR EACH ROW EXECUTE FUNCTION public.tg_feedback_vote_count();

DROP TRIGGER IF EXISTS feedback_votes_delete ON public.feedback_votes;
CREATE TRIGGER feedback_votes_delete
  AFTER DELETE ON public.feedback_votes
  FOR EACH ROW EXECUTE FUNCTION public.tg_feedback_vote_count();

-- Revoke EXECUTE on the trigger functions from anon/authenticated (security definer surface)
REVOKE EXECUTE ON FUNCTION public.tg_feedback_items_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_widget_settings_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_feedback_vote_count() FROM PUBLIC, anon, authenticated;

-- ── Auto-provision widget_settings for every business ─────────────────────
-- Generates a public_key and a settings row for businesses that don't have one yet.
CREATE OR REPLACE FUNCTION public.ensure_widget_settings()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  b record;
BEGIN
  FOR b IN SELECT id FROM public.businesses b
    WHERE NOT EXISTS (SELECT 1 FROM public.widget_settings ws WHERE ws.business_id = b.id)
  LOOP
    INSERT INTO public.widget_settings (business_id, public_key)
    VALUES (b.id, 'hs_' || encode(gen_random_bytes(12), 'hex'))
    ON CONFLICT (business_id) DO NOTHING;
  END LOOP;
END;
$$;

SELECT public.ensure_widget_settings();

-- Trigger to auto-create widget_settings when a new business is inserted.
CREATE OR REPLACE FUNCTION public.tg_business_widget_settings()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.widget_settings (business_id, public_key)
  VALUES (NEW.id, 'hs_' || encode(gen_random_bytes(12), 'hex'))
  ON CONFLICT (business_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS business_widget_settings ON public.businesses;
CREATE TRIGGER business_widget_settings
  AFTER INSERT ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.tg_business_widget_settings();

REVOKE EXECUTE ON FUNCTION public.ensure_widget_settings() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_business_widget_settings() FROM PUBLIC, anon, authenticated;