-- Phase 9: fix RLS on widget_submissions (was enabled with no policies → locked)
CREATE POLICY "service role manage widget submissions" ON public.widget_submissions
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "anon insert widget submissions" ON public.widget_submissions
  FOR INSERT TO anon WITH CHECK (true);