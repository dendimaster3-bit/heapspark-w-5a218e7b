-- BFCM (Black Friday / Cyber Monday) offer claims
CREATE TABLE IF NOT EXISTS public.bfcm_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  email text NOT NULL,
  whatsapp text,
  ip text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.bfcm_claims TO anon;
GRANT SELECT ON public.bfcm_claims TO authenticated;
GRANT ALL ON public.bfcm_claims TO service_role;

ALTER TABLE public.bfcm_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read bfcm claims count"
  ON public.bfcm_claims FOR SELECT TO anon
  USING (true);

CREATE POLICY "Authenticated read bfcm claims"
  ON public.bfcm_claims FOR SELECT TO authenticated
  USING (true);