-- Phase 5: storage RLS for the private cvs bucket.
-- Applicants manage their own CV objects; business owners download via
-- signed URLs generated server-side with the admin client (bypasses RLS).
CREATE POLICY "cvs_owner_upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'cvs' AND owner_id = auth.uid()::text);

CREATE POLICY "cvs_owner_read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'cvs' AND owner_id = auth.uid()::text);

CREATE POLICY "cvs_owner_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'cvs' AND owner_id = auth.uid()::text);