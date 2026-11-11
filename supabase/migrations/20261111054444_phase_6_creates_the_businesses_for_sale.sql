-- Phase 6: marketplace for businesses for sale.
-- business_sales (listings), sale_enquiries (buyer -> seller), sale_saved (buyer saves).
-- RLS on every table; grants for anon/authenticated/service_role.

CREATE TABLE public.business_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  slug text NOT NULL,
  title text NOT NULL,
  industry text NOT NULL,
  district_slug text NOT NULL,
  locality_slug text,
  asking_price_rs numeric NOT NULL,
  annual_revenue_rs numeric,
  annual_profit_rs numeric,
  reason_for_selling text,
  description text,
  photos text[] NOT NULL DEFAULT '{}',
  is_confidential boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft',
  payment_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX business_sales_slug_unique_idx ON public.business_sales (slug);
CREATE INDEX business_sales_seller_idx ON public.business_sales (seller_id);
CREATE INDEX business_sales_status_idx ON public.business_sales (status);
CREATE INDEX business_sales_industry_idx ON public.business_sales (industry);
CREATE INDEX business_sales_district_idx ON public.business_sales (district_slug);

CREATE TABLE public.sale_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.business_sales(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL,
  nda_accepted boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new',
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sale_enquiries_one_per_buyer UNIQUE (listing_id, buyer_id)
);

CREATE INDEX sale_enquiries_listing_idx ON public.sale_enquiries (listing_id);
CREATE INDEX sale_enquiries_buyer_idx ON public.sale_enquiries (buyer_id);
CREATE INDEX sale_enquiries_status_idx ON public.sale_enquiries (status);

CREATE TABLE public.sale_saved (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.business_sales(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sale_saved_one_per_user UNIQUE (listing_id, user_id)
);

CREATE INDEX sale_saved_user_idx ON public.sale_saved (user_id);

-- Grants
GRANT SELECT ON public.business_sales TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_sales TO authenticated;
GRANT ALL ON public.business_sales TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.sale_enquiries TO authenticated;
GRANT ALL ON public.sale_enquiries TO service_role;

GRANT SELECT, INSERT, DELETE ON public.sale_saved TO authenticated;
GRANT ALL ON public.sale_saved TO service_role;

-- RLS
ALTER TABLE public.business_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_saved ENABLE ROW LEVEL SECURITY;

-- business_sales: public can read only live listings.
CREATE POLICY "business_sales_public_read"
  ON public.business_sales FOR SELECT TO anon, authenticated
  USING (status = 'live');

-- sellers can read all their own listings (any status).
CREATE POLICY "business_sales_seller_read"
  ON public.business_sales FOR SELECT TO authenticated
  USING (seller_id = auth.uid());

-- sellers can insert their own listings.
CREATE POLICY "business_sales_seller_insert"
  ON public.business_sales FOR INSERT TO authenticated
  WITH CHECK (seller_id = auth.uid());

-- sellers can update/delete their own listings.
CREATE POLICY "business_sales_seller_update"
  ON public.business_sales FOR UPDATE TO authenticated
  USING (seller_id = auth.uid())
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "business_sales_seller_delete"
  ON public.business_sales FOR DELETE TO authenticated
  USING (seller_id = auth.uid());

-- sale_enquiries: buyers read their own; sellers read enquiries on their listings.
CREATE POLICY "sale_enquiries_buyer_read"
  ON public.sale_enquiries FOR SELECT TO authenticated
  USING (buyer_id = auth.uid());

CREATE POLICY "sale_enquiries_seller_read"
  ON public.sale_enquiries FOR SELECT TO authenticated
  USING (
    listing_id IN (
      SELECT id FROM public.business_sales WHERE seller_id = auth.uid()
    )
  );

-- buyers insert their own enquiries.
CREATE POLICY "sale_enquiries_buyer_insert"
  ON public.sale_enquiries FOR INSERT TO authenticated
  WITH CHECK (buyer_id = auth.uid());

-- only the listing seller may update enquiry status (approve/reject/reveal).
CREATE POLICY "sale_enquiries_seller_update"
  ON public.sale_enquiries FOR UPDATE TO authenticated
  USING (
    listing_id IN (
      SELECT id FROM public.business_sales WHERE seller_id = auth.uid()
    )
  )
  WITH CHECK (
    listing_id IN (
      SELECT id FROM public.business_sales WHERE seller_id = auth.uid()
    )
  );

-- sale_saved: owner only.
CREATE POLICY "sale_saved_owner_read"
  ON public.sale_saved FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "sale_saved_owner_insert"
  ON public.sale_saved FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "sale_saved_owner_delete"
  ON public.sale_saved FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- updated_at triggers
CREATE OR REPLACE FUNCTION public.touch_business_sales_updated_at()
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

CREATE TRIGGER business_sales_updated_at
  BEFORE UPDATE ON public.business_sales
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_business_sales_updated_at();

CREATE OR REPLACE FUNCTION public.touch_sale_enquiries_updated_at()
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

CREATE TRIGGER sale_enquiries_updated_at
  BEFORE UPDATE ON public.sale_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_sale_enquiries_updated_at();

-- Revoke EXECUTE on the helper functions from anon/authenticated (security advisor).
REVOKE EXECUTE ON FUNCTION public.touch_business_sales_updated_at() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.touch_sale_enquiries_updated_at() FROM PUBLIC;