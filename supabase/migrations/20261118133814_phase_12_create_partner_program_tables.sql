-- 1. Subcategories
CREATE TABLE IF NOT EXISTS public.subcategories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug text NOT NULL,
  name text NOT NULL,
  slug text NOT NULL,
  sort_order integer DEFAULT 0,
  is_hidden boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(category_slug, slug)
);

GRANT SELECT ON public.subcategories TO anon;
GRANT SELECT ON public.subcategories TO authenticated;
GRANT ALL ON public.subcategories TO service_role;

ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "subcategories public read" ON public.subcategories;
CREATE POLICY "subcategories public read" ON public.subcategories FOR SELECT TO anon USING (NOT is_hidden);
DROP POLICY IF EXISTS "subcategories auth read" ON public.subcategories;
CREATE POLICY "subcategories auth read" ON public.subcategories FOR SELECT TO authenticated USING (true);

-- 2. Partner slots
CREATE TABLE IF NOT EXISTS public.partner_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id uuid REFERENCES public.subcategories(id) ON DELETE CASCADE,
  category_slug text NOT NULL,
  subcategory_slug text NOT NULL,
  subcategory_name text NOT NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'under_review', 'taken')),
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  partner_name text,
  partner_email text,
  partner_phone text,
  since timestamptz,
  renews_at timestamptz,
  waitlist_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(category_slug, subcategory_slug)
);

GRANT SELECT ON public.partner_slots TO anon;
GRANT SELECT ON public.partner_slots TO authenticated;
GRANT ALL ON public.partner_slots TO service_role;

ALTER TABLE public.partner_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "partner_slots public read" ON public.partner_slots;
CREATE POLICY "partner_slots public read" ON public.partner_slots FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "partner_slots auth read" ON public.partner_slots;
CREATE POLICY "partner_slots auth read" ON public.partner_slots FOR SELECT TO authenticated USING (true);

-- 3. Partner applications permissions & policies
GRANT SELECT, INSERT ON public.partner_applications TO authenticated;
GRANT INSERT ON public.partner_applications TO anon;
GRANT ALL ON public.partner_applications TO service_role;

ALTER TABLE public.partner_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "partner_applications insert anon" ON public.partner_applications;
CREATE POLICY "partner_applications insert anon" ON public.partner_applications FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "partner_applications insert auth" ON public.partner_applications;
CREATE POLICY "partner_applications insert auth" ON public.partner_applications FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "partner_applications select own" ON public.partner_applications;
CREATE POLICY "partner_applications select own" ON public.partner_applications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 4. Barter deals
CREATE TABLE IF NOT EXISTS public.barter_deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  applicant_name text NOT NULL,
  business_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  offer_desc text NOT NULL,
  estimated_value_rs integer NOT NULL DEFAULT 0,
  frequency text NOT NULL DEFAULT 'monthly',
  requested_perks text NOT NULL,
  agreed_value_rs integer,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'approved', 'declined', 'completed')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

GRANT SELECT, INSERT ON public.barter_deals TO authenticated;
GRANT INSERT ON public.barter_deals TO anon;
GRANT ALL ON public.barter_deals TO service_role;

ALTER TABLE public.barter_deals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "barter_deals insert anon" ON public.barter_deals;
CREATE POLICY "barter_deals insert anon" ON public.barter_deals FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "barter_deals insert auth" ON public.barter_deals;
CREATE POLICY "barter_deals insert auth" ON public.barter_deals FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "barter_deals select own" ON public.barter_deals;
CREATE POLICY "barter_deals select own" ON public.barter_deals FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 5. Barter deliveries
CREATE TABLE IF NOT EXISTS public.barter_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id uuid NOT NULL REFERENCES public.barter_deals(id) ON DELETE CASCADE,
  period_label text NOT NULL,
  confirmed_at timestamptz DEFAULT now(),
  credit_rs integer NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

GRANT SELECT ON public.barter_deliveries TO authenticated;
GRANT ALL ON public.barter_deliveries TO service_role;
ALTER TABLE public.barter_deliveries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "barter_deliveries auth read" ON public.barter_deliveries;
CREATE POLICY "barter_deliveries auth read" ON public.barter_deliveries FOR SELECT TO authenticated USING (true);

-- 6. Partner deliverables
CREATE TABLE IF NOT EXISTS public.partner_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id uuid NOT NULL REFERENCES public.partner_slots(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  month_year text NOT NULL,
  payment_status text DEFAULT 'paid',
  website_status text DEFAULT 'live',
  community_status text DEFAULT 'active',
  community_members integer DEFAULT 0,
  ad_spend_rs integer DEFAULT 2500,
  posts_count integer DEFAULT 4,
  report_sent boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(slot_id, month_year)
);

GRANT SELECT ON public.partner_deliverables TO authenticated;
GRANT ALL ON public.partner_deliverables TO service_role;
ALTER TABLE public.partner_deliverables ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "partner_deliverables auth read" ON public.partner_deliverables;
CREATE POLICY "partner_deliverables auth read" ON public.partner_deliverables FOR SELECT TO authenticated USING (true);