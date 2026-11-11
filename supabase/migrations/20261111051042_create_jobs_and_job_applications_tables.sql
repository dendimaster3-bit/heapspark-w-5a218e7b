-- Phase 5: job portal
-- jobs + job_applications tables with RLS, grants, and a unique-application constraint.

CREATE TABLE public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  description text NOT NULL,
  job_type text NOT NULL DEFAULT 'full_time',
  category_slug text NOT NULL,
  district_slug text NOT NULL,
  salary_min_rs integer,
  salary_max_rs integer,
  salary_visible boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'open',
  featured_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX jobs_slug_unique_idx ON public.jobs (slug);
CREATE INDEX jobs_business_idx ON public.jobs (business_id);
CREATE INDEX jobs_status_idx ON public.jobs (status);
CREATE INDEX jobs_category_idx ON public.jobs (category_slug);
CREATE INDEX jobs_district_idx ON public.jobs (district_slug);
CREATE INDEX jobs_featured_until_idx ON public.jobs (featured_until);

CREATE TABLE public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note text,
  cv_path text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT job_applications_one_per_user UNIQUE (job_id, user_id)
);

CREATE INDEX job_applications_job_idx ON public.job_applications (job_id);
CREATE INDEX job_applications_user_idx ON public.job_applications (user_id);
CREATE INDEX job_applications_status_idx ON public.job_applications (status);

-- Grants
GRANT SELECT ON public.jobs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT ALL ON public.jobs TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.job_applications TO authenticated;
GRANT ALL ON public.job_applications TO service_role;

-- RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- jobs: public can read open jobs; owners can read all their own jobs (incl. closed).
CREATE POLICY "jobs_public_read_open"
  ON public.jobs FOR SELECT TO anon, authenticated
  USING (status = 'open');

CREATE POLICY "jobs_owner_read_all"
  ON public.jobs FOR SELECT TO authenticated
  USING (
    business_id IN (
      SELECT id FROM public.businesses WHERE owner_id = auth.uid()
    )
  );

-- jobs: owners can insert/update/delete their own businesses' jobs.
-- (Plan gating via canUse('jobs') is enforced in the server function.)
CREATE POLICY "jobs_owner_write"
  ON public.jobs FOR INSERT TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM public.businesses WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "jobs_owner_update"
  ON public.jobs FOR UPDATE TO authenticated
  USING (
    business_id IN (
      SELECT id FROM public.businesses WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM public.businesses WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "jobs_owner_delete"
  ON public.jobs FOR DELETE TO authenticated
  USING (
    business_id IN (
      SELECT id FROM public.businesses WHERE owner_id = auth.uid()
    )
  );

-- job_applications: applicants read their own; business owners read apps for their jobs.
CREATE POLICY "job_apps_applicant_read"
  ON public.job_applications FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "job_apps_owner_read"
  ON public.job_applications FOR SELECT TO authenticated
  USING (
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.businesses b ON b.id = j.business_id
      WHERE b.owner_id = auth.uid()
    )
  );

-- applicants insert their own applications.
CREATE POLICY "job_apps_applicant_insert"
  ON public.job_applications FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- only the business owner may update status (applicants cannot edit).
CREATE POLICY "job_apps_owner_update"
  ON public.job_applications FOR UPDATE TO authenticated
  USING (
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.businesses b ON b.id = j.business_id
      WHERE b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.businesses b ON b.id = j.business_id
      WHERE b.owner_id = auth.uid()
    )
  );

-- updated_at trigger for jobs
CREATE OR REPLACE FUNCTION public.touch_jobs_updated_at()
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

CREATE TRIGGER jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_jobs_updated_at();

-- updated_at trigger for job_applications
CREATE OR REPLACE FUNCTION public.touch_job_applications_updated_at()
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

CREATE TRIGGER job_applications_updated_at
  BEFORE UPDATE ON public.job_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_job_applications_updated_at();

-- Revoke EXECUTE on the helper functions from anon/authenticated (security advisor).
REVOKE EXECUTE ON FUNCTION public.touch_jobs_updated_at() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.touch_job_applications_updated_at() FROM PUBLIC;