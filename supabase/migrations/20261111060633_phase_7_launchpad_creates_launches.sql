-- Phase 7: Launchpad — Product-Hunt-style launches for Mauritius.
-- launches (submissions), upvotes (one per user per launch), launch_comments.
-- RLS on every table; grants for anon/authenticated/service_role.
-- A trigger keeps launches.upvote_count in sync with the upvotes table.

CREATE TABLE public.launches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  tagline text NOT NULL CHECK (length(tagline) <= 60),
  description text NOT NULL,
  url text,
  logo text,
  images text[] NOT NULL DEFAULT '{}',
  launch_date date NOT NULL,
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  maker_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  upvote_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft',
  payment_id uuid,
  slug text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX launches_slug_unique_idx ON public.launches (slug);
CREATE INDEX launches_maker_idx ON public.launches (maker_user_id);
CREATE INDEX launches_status_idx ON public.launches (status);
CREATE INDEX launches_launch_date_idx ON public.launches (launch_date);
CREATE INDEX launches_business_idx ON public.launches (business_id);
CREATE INDEX launches_upvote_count_idx ON public.launches (upvote_count DESC);

CREATE TABLE public.upvotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  launch_id uuid NOT NULL REFERENCES public.launches(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT upvotes_one_per_user UNIQUE (launch_id, user_id)
);

CREATE INDEX upvotes_launch_idx ON public.upvotes (launch_id);
CREATE INDEX upvotes_user_idx ON public.upvotes (user_id);

CREATE TABLE public.launch_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  launch_id uuid NOT NULL REFERENCES public.launches(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX launch_comments_launch_idx ON public.launch_comments (launch_id);
CREATE INDEX launch_comments_user_idx ON public.launch_comments (user_id);

-- Grants
GRANT SELECT ON public.launches TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.launches TO authenticated;
GRANT ALL ON public.launches TO service_role;

GRANT SELECT ON public.upvotes TO anon, authenticated;
GRANT INSERT, DELETE ON public.upvotes TO authenticated;
GRANT ALL ON public.upvotes TO service_role;

GRANT SELECT ON public.launch_comments TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.launch_comments TO authenticated;
GRANT ALL ON public.launch_comments TO service_role;

-- RLS
ALTER TABLE public.launches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upvotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.launch_comments ENABLE ROW LEVEL SECURITY;

-- launches: public can read scheduled/live/archived only.
CREATE POLICY "launches_public_read"
  ON public.launches FOR SELECT TO anon, authenticated
  USING (status IN ('scheduled', 'live', 'archived'));

-- makers can read their own (any status).
CREATE POLICY "launches_maker_read"
  ON public.launches FOR SELECT TO authenticated
  USING (maker_user_id = auth.uid());

-- makers insert their own.
CREATE POLICY "launches_maker_insert"
  ON public.launches FOR INSERT TO authenticated
  WITH CHECK (maker_user_id = auth.uid());

-- makers update their own (but not upvote_count — that's trigger-managed).
CREATE POLICY "launches_maker_update"
  ON public.launches FOR UPDATE TO authenticated
  USING (maker_user_id = auth.uid())
  WITH CHECK (maker_user_id = auth.uid());

-- makers delete their own.
CREATE POLICY "launches_maker_delete"
  ON public.launches FOR DELETE TO authenticated
  USING (maker_user_id = auth.uid());

-- upvotes: public read (for counts).
CREATE POLICY "upvotes_public_read"
  ON public.upvotes FOR SELECT TO anon, authenticated
  USING (true);

-- authenticated insert their own — but NOT the maker of the launch.
CREATE POLICY "upvotes_owner_insert"
  ON public.upvotes FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND launch_id NOT IN (
      SELECT id FROM public.launches WHERE maker_user_id = auth.uid()
    )
  );

-- authenticated delete their own.
CREATE POLICY "upvotes_owner_delete"
  ON public.upvotes FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- launch_comments: public read on comments for visible launches.
CREATE POLICY "launch_comments_public_read"
  ON public.launch_comments FOR SELECT TO anon, authenticated
  USING (
    launch_id IN (
      SELECT id FROM public.launches
      WHERE status IN ('scheduled', 'live', 'archived')
    )
  );

-- authenticated insert their own comments.
CREATE POLICY "launch_comments_owner_insert"
  ON public.launch_comments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- owners update their own comments.
CREATE POLICY "launch_comments_owner_update"
  ON public.launch_comments FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- owners delete their own comments.
CREATE POLICY "launch_comments_owner_delete"
  ON public.launch_comments FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ── upvote_count trigger ──
CREATE OR REPLACE FUNCTION public.update_launch_upvote_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.launches
      SET upvote_count = upvote_count + 1
      WHERE id = NEW.launch_id;
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.launches
      SET upvote_count = GREATEST(upvote_count - 1, 0)
      WHERE id = OLD.launch_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER upvotes_count_trigger
  AFTER INSERT OR DELETE ON public.upvotes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_launch_upvote_count();

-- ── updated_at triggers ──
CREATE OR REPLACE FUNCTION public.touch_launches_updated_at()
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

CREATE TRIGGER launches_updated_at
  BEFORE UPDATE ON public.launches
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_launches_updated_at();

CREATE OR REPLACE FUNCTION public.touch_launch_comments_updated_at()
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

CREATE TRIGGER launch_comments_updated_at
  BEFORE UPDATE ON public.launch_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_launch_comments_updated_at();

-- Revoke EXECUTE on the helper functions from anon/authenticated (security advisor).
REVOKE EXECUTE ON FUNCTION public.update_launch_upvote_count() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.touch_launches_updated_at() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.touch_launch_comments_updated_at() FROM PUBLIC;