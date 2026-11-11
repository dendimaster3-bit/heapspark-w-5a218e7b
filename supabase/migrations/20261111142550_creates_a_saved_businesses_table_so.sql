CREATE TABLE IF NOT EXISTS public.saved_businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, business_id)
);

GRANT SELECT, INSERT, DELETE ON public.saved_businesses TO authenticated;
GRANT ALL ON public.saved_businesses TO service_role;

ALTER TABLE public.saved_businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own saved businesses"
  ON public.saved_businesses
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users save businesses"
  ON public.saved_businesses
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users remove saved businesses"
  ON public.saved_businesses
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);