-- has_role helper (security definer, avoids recursion on user_roles)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
$$;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, anon, service_role;

-- Storage RLS for business-photos bucket (private bucket; public reads, owner writes)
CREATE POLICY "business-photos public read"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'business-photos');

CREATE POLICY "business-photos auth read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'business-photos');

CREATE POLICY "business-photos owner insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'business-photos' AND owner_id = (select auth.uid()::text));

CREATE POLICY "business-photos owner update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'business-photos' AND owner_id = (select auth.uid()::text))
  WITH CHECK (bucket_id = 'business-photos' AND owner_id = (select auth.uid()::text));

CREATE POLICY "business-photos owner delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'business-photos' AND owner_id = (select auth.uid()::text));