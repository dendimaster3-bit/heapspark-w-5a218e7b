-- ============================================================
-- Phase 2B (2): ad products, ad bookings, service plans/orders,
-- partner applications, referral codes/referrals, contact messages.
-- Prices seeded from the settings table (never hard-coded).
-- ============================================================

-- ── ad_products ─────────────────────────────────────────────
CREATE TABLE public.ad_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  kind text NOT NULL,                 -- sidebar | featured | category_spot | audit
  price_rs numeric NOT NULL,
  billing text NOT NULL,             -- monthly | one_time
  slots_total int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ad_products TO anon;
GRANT SELECT ON public.ad_products TO authenticated;
GRANT ALL ON public.ad_products TO service_role;

ALTER TABLE public.ad_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ad_products public read" ON public.ad_products
  FOR SELECT TO anon USING (true);
CREATE POLICY "ad_products auth read" ON public.ad_products
  FOR SELECT TO authenticated USING (true);

-- Seed from settings (ad_spot_rs, featured_business_rs, category_spot_rs, audit_rs)
INSERT INTO public.ad_products (slug, name, kind, price_rs, billing, slots_total)
SELECT 'main_ad_spot', 'Main Ad Spot', 'sidebar', ad_spot_rs, 'monthly', 10 FROM public.settings WHERE id = 1
UNION ALL
SELECT 'featured_business', 'Featured Business', 'featured', featured_business_rs, 'monthly', 5 FROM public.settings WHERE id = 1
UNION ALL
SELECT 'premium_category_spot', 'Premium Category Spot', 'category_spot', category_spot_rs, 'monthly', 17 FROM public.settings WHERE id = 1
UNION ALL
SELECT 'audit_business', 'Audit Business', 'audit', audit_rs, 'one_time', 1 FROM public.settings WHERE id = 1;

-- ── ad_bookings ─────────────────────────────────────────────
CREATE TABLE public.ad_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  product_slug text NOT NULL,
  position text,                      -- left | right (sidebar)
  slot_index int,                     -- 1-5 sidebar, 1-5 featured
  category_slug text,                 -- premium category spot
  creative jsonb,                     -- { tagline, destination_url, logo, business_name, badge }
  status text NOT NULL DEFAULT 'pending_payment', -- pending_payment -> pending_approval -> active | rejected
  payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL,
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ad_bookings TO anon;
GRANT SELECT ON public.ad_bookings TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.ad_bookings TO authenticated;
GRANT ALL ON public.ad_bookings TO service_role;

ALTER TABLE public.ad_bookings ENABLE ROW LEVEL SECURITY;
-- Public can read only active bookings (side rails / featured / category banners)
CREATE POLICY "ad_bookings public read active" ON public.ad_bookings
  FOR SELECT TO anon USING (status = 'active');
CREATE POLICY "ad_bookings auth read active" ON public.ad_bookings
  FOR SELECT TO authenticated USING (status = 'active');
-- Owner can read/write their own bookings (any status)
CREATE POLICY "ad_bookings owner read" ON public.ad_bookings
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "ad_bookings owner insert" ON public.ad_bookings
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "ad_bookings owner update" ON public.ad_bookings
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "ad_bookings owner delete" ON public.ad_bookings
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- ── service_plans ───────────────────────────────────────────
CREATE TABLE public.service_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  monthly_rs numeric NOT NULL,
  setup_rs numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.service_plans TO anon;
GRANT SELECT ON public.service_plans TO authenticated;
GRANT ALL ON public.service_plans TO service_role;

ALTER TABLE public.service_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_plans public read" ON public.service_plans
  FOR SELECT TO anon USING (true);
CREATE POLICY "service_plans auth read" ON public.service_plans
  FOR SELECT TO authenticated USING (true);

INSERT INTO public.service_plans (slug, name, monthly_rs, setup_rs)
SELECT '1-page', '1-Page Website', site_1page_rs, site_1page_setup_rs FROM public.settings WHERE id = 1
UNION ALL
SELECT '5-page', '5-Page Website', site_5page_rs, site_5page_setup_rs FROM public.settings WHERE id = 1;

-- ── service_orders ───────────────────────────────────────────
-- Covers Smart Website orders AND audit requests (kind column).
CREATE TABLE public.service_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  kind text NOT NULL DEFAULT 'website',  -- website | audit
  plan_slug text,                         -- 1-page | 5-page (website) | audit_business (audit)
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  contact_name text,
  contact_email text,
  contact_phone text,
  details jsonb,                           -- audit answers / website extras
  status text NOT NULL DEFAULT 'new',     -- new | contacted | won | lost
  notes text,
  payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.service_orders TO authenticated;
GRANT INSERT, UPDATE ON public.service_orders TO authenticated;
GRANT ALL ON public.service_orders TO service_role;

ALTER TABLE public.service_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_orders owner read" ON public.service_orders
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "service_orders owner insert" ON public.service_orders
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "service_orders owner update" ON public.service_orders
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ── partner_applications ────────────────────────────────────
CREATE TABLE public.partner_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  kind text NOT NULL DEFAULT 'founding_partner', -- founding_partner | talk_to_us
  full_name text NOT NULL,
  business_name text,
  category_slug text,
  phone text,
  email text,
  website text,
  message text,
  status text NOT NULL DEFAULT 'new',   -- new | contacted | won | lost
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.partner_applications TO authenticated;
GRANT INSERT ON public.partner_applications TO authenticated;
GRANT ALL ON public.partner_applications TO service_role;

ALTER TABLE public.partner_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "partner_applications owner read" ON public.partner_applications
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "partner_applications owner insert" ON public.partner_applications
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- ── referral_codes ──────────────────────────────────────────
CREATE TABLE public.referral_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.referral_codes TO anon;
GRANT SELECT ON public.referral_codes TO authenticated;
GRANT INSERT ON public.referral_codes TO authenticated;
GRANT ALL ON public.referral_codes TO service_role;

ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
-- Public can look up a code by value (for validation at sign-up / listing)
CREATE POLICY "referral_codes public read" ON public.referral_codes
  FOR SELECT TO anon USING (true);
CREATE POLICY "referral_codes auth read" ON public.referral_codes
  FOR SELECT TO authenticated USING (true);
-- Owner can create their own code (one per user via UNIQUE)
CREATE POLICY "referral_codes owner insert" ON public.referral_codes
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- ── referrals ────────────────────────────────────────────────
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  referred_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  referred_business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  referral_code text,
  status text NOT NULL DEFAULT 'pending', -- pending | qualified | rewarded
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "referrals referrer read" ON public.referrals
  FOR SELECT TO authenticated USING (referrer_user_id = auth.uid());

-- ── contact_messages ────────────────────────────────────────
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_name text,
  last_name text,
  email text,
  phone text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',   -- new | contacted | won | lost
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.contact_messages TO authenticated;
GRANT INSERT ON public.contact_messages TO anon;
GRANT INSERT ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contact_messages owner read" ON public.contact_messages
  FOR SELECT TO authenticated USING (user_id = auth.uid());
-- Anonymous + authed inserts (public contact form)
CREATE POLICY "contact_messages anon insert" ON public.contact_messages
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "contact_messages auth insert" ON public.contact_messages
  FOR INSERT TO authenticated WITH CHECK (true);

-- ── Extend payments.product_ref to carry referral + product info ──
-- (no schema change needed; product_ref is jsonb. Documented here for clarity.)
-- membership product_ref: { plan, billing_cycle, business_slug, business_name, referral_code? }
-- ad_booking product_ref:  { product_slug, position, slot_index, category_slug, business_id }
-- service_order product_ref: { kind, plan_slug, business_id }