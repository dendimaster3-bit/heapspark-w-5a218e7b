CREATE TABLE public.form_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_type text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'new',
  reject_reason text,
  submitter_ip text,
  created_at timestamptz NOT NULL DEFAULT now(),
  handled_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  handled_at timestamptz
);

ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.form_submissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.form_submissions TO service_role;

CREATE POLICY "Users insert form submissions" ON public.form_submissions
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Users read own submissions" ON public.form_submissions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_form_submissions_status ON public.form_submissions(status);
CREATE INDEX idx_form_submissions_type ON public.form_submissions(form_type);
CREATE INDEX idx_form_submissions_user ON public.form_submissions(user_id);
CREATE INDEX idx_form_submissions_created ON public.form_submissions(created_at DESC);