-- 1. Add settings columns for Partner program
ALTER TABLE public.settings
  ADD COLUMN IF NOT EXISTS partner_price_rs integer DEFAULT 5000,
  ADD COLUMN IF NOT EXISTS partner_ad_budget_rs integer DEFAULT 2500,
  ADD COLUMN IF NOT EXISTS partner_posts_per_month integer DEFAULT 4,
  ADD COLUMN IF NOT EXISTS partner_review_stands integer DEFAULT 2,
  ADD COLUMN IF NOT EXISTS partner_waitlist_priority_days integer DEFAULT 7,
  ADD COLUMN IF NOT EXISTS partner_payment_grace_days integer DEFAULT 7,
  ADD COLUMN IF NOT EXISTS partner_lapse_release_days integer DEFAULT 30;

-- 2. Add subcategory columns to businesses
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS subcategory_slug text,
  ADD COLUMN IF NOT EXISTS subcategory_name text,
  ADD COLUMN IF NOT EXISTS is_partner boolean DEFAULT false;

-- 3. Subcategories table
CREATE TABLE IF NOT EXISTS public.subcategories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug text NOT NULL REFERENCES public.categories(slug) ON DELETE CASCADE,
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

-- 4. Partner slots table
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

-- 5. Partner applications
CREATE TABLE IF NOT EXISTS public.partner_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id uuid REFERENCES public.partner_slots(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  category_slug text NOT NULL,
  subcategory_slug text NOT NULL,
  subcategory_name text NOT NULL,
  kind text NOT NULL DEFAULT 'claim' CHECK (kind IN ('claim', 'waitlist', 'new_subcategory')),
  applicant_name text NOT NULL,
  business_name text NOT NULL,
  applicant_phone text NOT NULL,
  applicant_email text NOT NULL,
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  website_social text,
  goals text,
  agreed_terms boolean DEFAULT true,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'waitlisted', 'rejected')),
  rejection_reason text,
  payment_link text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

GRANT SELECT, INSERT ON public.partner_applications TO authenticated;
GRANT INSERT ON public.partner_applications TO anon;
GRANT ALL ON public.partner_applications TO service_role;

ALTER TABLE public.partner_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "partner_applications insert anon" ON public.partner_applications;
CREATE POLICY "partner_applications insert anon" ON public.partner_applications FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "partner_applications insert auth" ON public.partner_applications;
CREATE POLICY "partner_applications insert auth" ON public.partner_applications FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "partner_applications select own" ON public.partner_applications;
CREATE POLICY "partner_applications select own" ON public.partner_applications FOR SELECT TO authenticated USING (auth.uid() = user_id OR auth.jwt() ->> 'email' = applicant_email);

-- 6. Barter deals & deliveries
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
CREATE POLICY "barter_deals select own" ON public.barter_deals FOR SELECT TO authenticated USING (auth.uid() = user_id OR auth.jwt() ->> 'email' = email);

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

-- 7. Partner deliverables (for Superadmin tracking & partner dashboard)
CREATE TABLE IF NOT EXISTS public.partner_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id uuid NOT NULL REFERENCES public.partner_slots(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  month_year text NOT NULL, -- e.g. "2026-11"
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

-- 8. Seed Subcategories and initialize partner_slots
-- Let's populate subcategories according to requirements
DO $$
DECLARE
  v_cat RECORD;
  v_sub RECORD;
BEGIN
  -- Helper array mapping: category_slug, name, slug, sort_order
  CREATE TEMP TABLE temp_subs (
    cat_slug text,
    name text,
    slug text,
    sort_order integer
  ) ON COMMIT DROP;

  INSERT INTO temp_subs VALUES
    -- Restaurants & Food
    ('restaurants-food', 'Restaurants', 'restaurants', 1),
    ('restaurants-food', 'Cafés', 'cafes', 2),
    ('restaurants-food', 'Bakeries & pastry', 'bakeries-pastry', 3),
    ('restaurants-food', 'Street food & snacks', 'street-food-snacks', 4),
    ('restaurants-food', 'Catering', 'catering', 5),
    ('restaurants-food', 'Bars & pubs', 'bars-pubs', 6),
    -- Beauty & Wellness
    ('beauty-wellness', 'Hair salons', 'hair-salons', 1),
    ('beauty-wellness', 'Barbers', 'barbers', 2),
    ('beauty-wellness', 'Nail salons', 'nail-salons', 3),
    ('beauty-wellness', 'Spas & massage', 'spas-massage', 4),
    ('beauty-wellness', 'Makeup artists', 'makeup-artists', 5),
    ('beauty-wellness', 'Skincare & aesthetics', 'skincare-aesthetics', 6),
    -- Automotive
    ('automotive', 'Garages & mechanics', 'garages-mechanics', 1),
    ('automotive', 'Car wash & detailing', 'car-wash-detailing', 2),
    ('automotive', 'Tyres & batteries', 'tyres-batteries', 3),
    ('automotive', 'Car rental', 'car-rental', 4),
    ('automotive', 'Spare parts', 'spare-parts', 5),
    ('automotive', 'Panel beating & painting', 'panel-beating-painting', 6),
    -- Home Services
    ('home-services', 'Plumbers', 'plumbers', 1),
    ('home-services', 'Electricians', 'electricians', 2),
    ('home-services', 'Cleaning', 'cleaning', 3),
    ('home-services', 'Pest control', 'pest-control', 4),
    ('home-services', 'Air conditioning', 'air-conditioning', 5),
    ('home-services', 'Gardening & landscaping', 'gardening-landscaping', 6),
    -- Construction & Trades
    ('construction-trades', 'Builders & contractors', 'builders-contractors', 1),
    ('construction-trades', 'Painters', 'painters', 2),
    ('construction-trades', 'Carpentry & joinery', 'carpentry-joinery', 3),
    ('construction-trades', 'Aluminium & glass', 'aluminium-glass', 4),
    ('construction-trades', 'Tiling & flooring', 'tiling-flooring', 5),
    ('construction-trades', 'Architects & design', 'architects-design', 6),
    -- Health & Medical
    ('health-medical', 'Clinics & doctors', 'clinics-doctors', 1),
    ('health-medical', 'Dentists', 'dentists', 2),
    ('health-medical', 'Pharmacies', 'pharmacies', 3),
    ('health-medical', 'Physiotherapy', 'physiotherapy', 4),
    ('health-medical', 'Opticians', 'opticians', 5),
    ('health-medical', 'Laboratories', 'laboratories', 6),
    -- Professional Services
    ('professional-services', 'Lawyers & notaries', 'lawyers-notaries', 1),
    ('professional-services', 'Accountants', 'accountants', 2),
    ('professional-services', 'Consultants', 'consultants', 3),
    ('professional-services', 'Marketing & design', 'marketing-design', 4),
    ('professional-services', 'Printing', 'printing', 5),
    ('professional-services', 'Translation', 'translation', 6),
    -- Shopping & Retail
    ('shopping-retail', 'Fashion & clothing', 'fashion-clothing', 1),
    ('shopping-retail', 'Electronics', 'electronics', 2),
    ('shopping-retail', 'Furniture & home', 'furniture-home', 3),
    ('shopping-retail', 'Jewellery', 'jewellery', 4),
    ('shopping-retail', 'Supermarkets & grocery', 'supermarkets-grocery', 5),
    ('shopping-retail', 'Gifts & flowers', 'gifts-flowers', 6),
    -- Fitness & Sports
    ('fitness-sports', 'Gyms', 'gyms', 1),
    ('fitness-sports', 'Personal trainers', 'personal-trainers', 2),
    ('fitness-sports', 'Yoga & pilates', 'yoga-pilates', 3),
    ('fitness-sports', 'Martial arts', 'martial-arts', 4),
    ('fitness-sports', 'Sports clubs', 'sports-clubs', 5),
    ('fitness-sports', 'Dance studios', 'dance-studios', 6),
    -- Hotels & Accommodation
    ('hotels-accommodation', 'Hotels', 'hotels', 1),
    ('hotels-accommodation', 'Guesthouses', 'guesthouses', 2),
    ('hotels-accommodation', 'Villas & apartments', 'villas-apartments', 3),
    ('hotels-accommodation', 'Boutique hotels', 'boutique-hotels', 4),
    -- Tourism & Activities
    ('tourism-activities', 'Tours & excursions', 'tours-excursions', 1),
    ('tourism-activities', 'Boat trips & catamarans', 'boat-trips-catamarans', 2),
    ('tourism-activities', 'Diving & water sports', 'diving-water-sports', 3),
    ('tourism-activities', 'Hiking & nature', 'hiking-nature', 4),
    ('tourism-activities', 'Attractions & parks', 'attractions-parks', 5),
    -- Education & Training
    ('education-training', 'Schools', 'schools', 1),
    ('education-training', 'Tutors', 'tutors', 2),
    ('education-training', 'Language schools', 'language-schools', 3),
    ('education-training', 'Driving schools', 'driving-schools', 4),
    ('education-training', 'Training centres', 'training-centres', 5),
    ('education-training', 'Music & arts lessons', 'music-arts-lessons', 6),
    -- Technology
    ('technology', 'IT support', 'it-support', 1),
    ('technology', 'Web & software development', 'web-software-development', 2),
    ('technology', 'Phone & computer repair', 'phone-computer-repair', 3),
    ('technology', 'Networking & CCTV', 'networking-cctv', 4),
    ('technology', 'Telecom', 'telecom', 5),
    -- Real Estate
    ('real-estate', 'Estate agents', 'estate-agents', 1),
    ('real-estate', 'Rentals', 'rentals', 2),
    ('real-estate', 'Property development', 'property-development', 3),
    ('real-estate', 'Property management', 'property-management', 4),
    -- Financial Services
    ('financial-services', 'Banks', 'banks', 1),
    ('financial-services', 'Insurance', 'insurance', 2),
    ('financial-services', 'Loans & credit', 'loans-credit', 3),
    ('financial-services', 'Financial advisors', 'financial-advisors', 4),
    ('financial-services', 'Money transfer', 'money-transfer', 5),
    -- Events & Entertainment
    ('events-entertainment', 'Event planners', 'event-planners', 1),
    ('events-entertainment', 'DJs & music', 'djs-music', 2),
    ('events-entertainment', 'Venues', 'venues', 3),
    ('events-entertainment', 'Photographers & videographers', 'photographers-videographers', 4),
    ('events-entertainment', 'Decor & rentals', 'decor-rentals', 5),
    ('events-entertainment', 'Wedding services', 'wedding-services', 6),
    -- Other Local Services
    ('other-local-services', 'Laundry & dry cleaning', 'laundry-dry-cleaning', 1),
    ('other-local-services', 'Tailoring', 'tailoring', 2),
    ('other-local-services', 'Pet services', 'pet-services', 3),
    ('other-local-services', 'Courier & delivery', 'courier-delivery', 4),
    ('other-local-services', 'Funeral services', 'funeral-services', 5);

  -- Insert subcategories if category exists
  INSERT INTO public.subcategories (category_slug, name, slug, sort_order)
  SELECT t.cat_slug, t.name, t.slug, t.sort_order
  FROM temp_subs t
  JOIN public.categories c ON c.slug = t.cat_slug
  ON CONFLICT (category_slug, slug) DO UPDATE
  SET name = EXCLUDED.name, sort_order = EXCLUDED.sort_order;

  -- Ensure partner_slots exists for every subcategory
  INSERT INTO public.partner_slots (subcategory_id, category_slug, subcategory_slug, subcategory_name, status)
  SELECT s.id, s.category_slug, s.slug, s.name, 'available'
  FROM public.subcategories s
  ON CONFLICT (category_slug, subcategory_slug) DO NOTHING;

END $$;