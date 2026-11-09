-- ============================================================
-- Phase 2: directory data model (tables + seed)
-- ============================================================

-- ── categories ─────────────────────────────────────────────
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  icon text,
  intro text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.categories FOR SELECT TO anon USING (true);
CREATE POLICY "categories auth read" ON public.categories FOR SELECT TO authenticated USING (true);

INSERT INTO public.categories (slug, name, icon, intro, sort_order) VALUES
('restaurants','Restaurants & Food','UtensilsCrossed','Discover restaurants, cafés, bakeries and food spots across Mauritius.',1),
('beauty','Beauty & Wellness','Sparkles','Salons, spas, barbers and wellness professionals near you.',2),
('automotive','Automotive','Car','Garages, mechanics, car wash and auto services in Mauritius.',3),
('home-services','Home Services','Home','Plumbers, electricians, cleaners and home maintenance pros.',4),
('construction','Construction & Trades','HardHat','Builders, contractors, painters and trade specialists.',5),
('health','Health & Medical','HeartPulse','Clinics, dentists, pharmacies and medical professionals.',6),
('professional-services','Professional services','Briefcase','Lawyers, accountants, consultants and professional firms.',7),
('shopping','Shopping & Retail','ShoppingBag','Shops, boutiques, retailers and local stores.',8),
('fitness','Fitness & Sports','Dumbbell','Gyms, trainers, sports clubs and fitness centres.',9),
('hotels','Hotels & Accommodation','BedDouble','Hotels, guesthouses and accommodation across Mauritius.',10),
('tourism','Tourism & Activities','MapPin','Tours, excursions and activities around the island.',11),
('education','Education & Training','GraduationCap','Schools, tutors, training centres and courses.',12),
('technology','Technology','Laptop','IT services, repair, software and tech providers.',13),
('real-estate','Real Estate','Building2','Agents, rentals, property and real estate services.',14),
('financial','Financial Services','Landmark','Banks, insurance, loans and financial advisors.',15),
('events','Events & Entertainment','PartyPopper','Event planners, DJs, venues and entertainment.',16),
('other','Other Local Services','Store','Other trusted local businesses across Mauritius.',17);

-- ── businesses ────────────────────────────────────────────
CREATE TABLE public.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  logo text,
  cover text,
  category_slug text NOT NULL,
  description text,
  district_slug text NOT NULL,
  locality_slug text NOT NULL,
  address text,
  phone text,
  whatsapp text,
  email text,
  website text,
  google_maps_url text,
  google_review_link text,
  services text[],
  products text[],
  social jsonb,
  hours jsonb,
  promo_offer text,
  is_featured boolean NOT NULL DEFAULT false,
  is_founding_member boolean NOT NULL DEFAULT false,
  founding_partner_category text,
  status text NOT NULL DEFAULT 'pending',
  rating numeric(2,1),
  review_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.businesses TO anon;
GRANT SELECT ON public.businesses TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.businesses TO authenticated;
GRANT ALL ON public.businesses TO service_role;

ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "businesses public read" ON public.businesses FOR SELECT TO anon USING (status = 'active');
CREATE POLICY "businesses auth read" ON public.businesses FOR SELECT TO authenticated USING (status = 'active');
CREATE POLICY "businesses owner read" ON public.businesses FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "businesses owner insert" ON public.businesses FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "businesses owner update" ON public.businesses FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "businesses owner delete" ON public.businesses FOR DELETE TO authenticated USING (owner_id = auth.uid());

-- ── memberships ────────────────────────────────────────────
CREATE TABLE public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  plan text NOT NULL,
  billing_cycle text,
  is_founding boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  started_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.memberships TO anon;
GRANT SELECT ON public.memberships TO authenticated;
GRANT ALL ON public.memberships TO service_role;

ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "memberships public read" ON public.memberships FOR SELECT TO anon USING (is_founding AND status = 'active');
CREATE POLICY "memberships owner read" ON public.memberships FOR SELECT TO authenticated USING (business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid()));

-- ── payments ─────────────────────────────────────────────
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  product_type text NOT NULL,
  product_ref jsonb,
  amount_rs numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  provider text DEFAULT 'CRM',
  provider_order_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments owner read" ON public.payments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "payments owner insert" ON public.payments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "payments owner update" ON public.payments FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "payments owner delete" ON public.payments FOR DELETE TO authenticated USING (user_id = auth.uid());

-- ── settings (single row, id = 1) ─────────────────────────
CREATE TABLE public.settings (
  id int PRIMARY KEY DEFAULT 1,
  basic_monthly_rs numeric NOT NULL DEFAULT 250,
  basic_annual_rs numeric NOT NULL DEFAULT 2500,
  pro_monthly_rs numeric NOT NULL DEFAULT 750,
  pro_annual_rs numeric NOT NULL DEFAULT 7500,
  premium_monthly_rs numeric NOT NULL DEFAULT 1500,
  premium_annual_rs numeric NOT NULL DEFAULT 15000,
  founding_spots int NOT NULL DEFAULT 100,
  sale_listing_rs numeric NOT NULL DEFAULT 1000,
  launch_rs numeric NOT NULL DEFAULT 500,
  ad_spot_rs numeric NOT NULL DEFAULT 1000,
  featured_business_rs numeric NOT NULL DEFAULT 500,
  category_spot_rs numeric NOT NULL DEFAULT 500,
  audit_rs numeric NOT NULL DEFAULT 500,
  site_1page_rs numeric NOT NULL DEFAULT 1000,
  site_1page_setup_rs numeric NOT NULL DEFAULT 1000,
  site_5page_rs numeric NOT NULL DEFAULT 2000,
  site_5page_setup_rs numeric NOT NULL DEFAULT 5000,
  plan_features jsonb NOT NULL DEFAULT '{"free":{"photos":3},"basic":{"photos":6},"pro":{"photos":12},"premium":{"photos":24}}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.settings TO anon;
GRANT SELECT ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings public read" ON public.settings FOR SELECT TO anon USING (true);
CREATE POLICY "settings auth read" ON public.settings FOR SELECT TO authenticated USING (true);

INSERT INTO public.settings (id) VALUES (1);

-- ── Seed 8 demo businesses ──
INSERT INTO public.businesses (owner_id, slug, name, logo, cover, category_slug, description, district_slug, locality_slug, address, phone, whatsapp, website, google_maps_url, google_review_link, services, hours, is_featured, is_founding_member, status, rating, review_count) VALUES
(NULL, 'lekip-chennai-emplas', 'Lekip Chennai Emplas', 'https://vibe.filesafe.space/1777481850115067753/attachments/34ead79b-fd6d-4407-a58c-42b9dc10f81e.jpg', NULL, 'shopping', 'Indian and South Indian-inspired fashion retailer offering sarees, jewellery, kurtas, dhotis, kurtis and other ethnic wear.', 'grand-port', 'nouvelle-france', 'A10 / Royal Road, Nouvelle France, Mauritius', '+230 5925 4481', '+23059254481', NULL, 'https://www.google.com/maps/search/?api=1&query=Lekip+Chennai+Emplas+Nouvelle+France+Mauritius', 'https://g.page/r/CRv4jCHDaJv7EBM/review', ARRAY['Sarees & Indian Wear','Traditional Jewellery','Kurtas & Dhotis','Ethnic Fashion Accessories'], '[{"day":"Monday","hours":"11:00 - 17:45"},{"day":"Tuesday","hours":"11:00 - 17:45"},{"day":"Wednesday","hours":"11:00 - 17:45"},{"day":"Thursday","hours":"Closed"},{"day":"Friday","hours":"11:00 - 19:00"},{"day":"Saturday","hours":"10:00 - 16:00"},{"day":"Sunday","hours":"10:00 - 12:00"}]', false, false, 'active', 5.0, 1),
(NULL, 'shimmi-nailies', 'Shimmi Nailies', 'https://vibe.filesafe.space/1777481850115067753/attachments/f23b2d06-6959-4ce1-bd9d-7a2ac92da68d.jpg', NULL, 'beauty', 'Nail salon in Roches Noires providing dedicated nail art, manicure, pedicure and personal-beauty services.', 'riviere-du-rempart', 'roches-noires', 'Cremation Road, Roches Noires, Mauritius', '+230 5505 7567', '+23055057567', NULL, 'https://www.google.com/maps/search/?api=1&query=Shimmi+Nailies+Roches+Noires+Mauritius', 'https://g.page/r/CUqg2aOguLquEBM/review', ARRAY['Nail Art & Extensions','Gel & Acrylic Nails','Manicure','Pedicure'], '[{"day":"Monday - Sunday","hours":"10:00 - 16:00"}]', false, false, 'active', 5.0, 1),
(NULL, 'floreal-beauty-parlour-spa', 'Floréal Beauty Parlour & Spa', 'https://vibe.filesafe.space/1777481850115067753/attachments/397fca18-b18b-4b17-af20-f471a9c83e9f.jpg', NULL, 'beauty', 'Beauty salon and spa offering beauty treatments, body scrubs and massage services, including back massage by appointment.', 'plaines-wilhems', 'floreal', 'MGR5+V3R, John Kennedy Avenue, Vacoas-Phoenix / Floréal, Mauritius', '+230 5508 5858', '+23055085858', NULL, 'https://www.google.com/maps/search/?api=1&query=Floreal+Beauty+Parlour+Spa+John+Kennedy+Avenue+Mauritius', 'https://g.page/r/CfRyGcQTNxX4EBM/review', ARRAY['Body Scrubs & Spa Treatments','Massage Services','Facial Care','Beauty Treatments'], '[{"day":"Monday - Saturday","hours":"09:30 - 17:30"},{"day":"Sunday","hours":"Closed"}]', false, false, 'active', NULL, 0),
(NULL, 'blissful-beauty-spa', 'Blissful Beauty Spa', 'https://vibe.filesafe.space/1777481850115067753/attachments/5a25d99a-a43c-4d7d-8718-b2ddf853a36c.png', NULL, 'beauty', 'Beauty and wellness salon focused on beauty treatments, nail care, personal care and relaxation services.', 'plaines-wilhems', 'floreal', 'Shell Filling Station, corner of Swami Sivananda & Floreal Road, Mauritius', '+230 5504 2108', '+23055042108', NULL, 'https://www.google.com/maps/search/?api=1&query=Blissful+Beauty+Spa+Shell+Filling+Station+Floreal+Mauritius', 'https://g.page/r/CfzA2pjMLHyoEBM/review', ARRAY['Nail Care','Facials & Skin Treatments','Personal Care','Relaxation & Massage'], '[{"day":"Monday - Saturday","hours":"09:30 - 18:30"},{"day":"Sunday","hours":"Closed"}]', false, false, 'active', NULL, 0),
(NULL, 'hs-beauty-corner', 'Hansini Sahye Beauty Corner', 'https://vibe.filesafe.space/1777481850115067753/attachments/6d867bdf-2c26-4e2d-94a7-7b6cbb1d4239.jpg', NULL, 'beauty', 'Women-owned beauty salon in Port Louis offering personalized makeup, skincare and personal beauty services.', 'port-louis', 'port-louis', 'Ste Marie Street, Port Louis, Mauritius', '+230 5832 8386', '+23058328386', NULL, 'https://www.google.com/maps/search/?api=1&query=Hansini+Sahye+Beauty+Corner+Ste+Marie+Street+Port+Louis+Mauritius', 'https://g.page/r/Cf6iseVOmMvNEBM/review', ARRAY['Bridal & Event Makeup','Facial Treatments','Eyebrow Shaping','Skin & Beauty Consultation'], '[{"day":"Monday - Friday","hours":"09:30 - 18:00"},{"day":"Saturday","hours":"09:30 - 15:00"},{"day":"Sunday","hours":"Closed"}]', false, false, 'active', 5.0, 1),
(NULL, 'velvet-touch-spa', 'Velvet Touch Spa', 'https://vibe.filesafe.space/1777481850115067753/attachments/443842c8-5183-4355-a665-a5021c9c71f8.jpg', NULL, 'beauty', 'Massage and spa business promoting body pampering, deep relaxation and wellness services.', 'port-louis', 'cassis', '8E, Cité Laval Street, Port Louis, Mauritius', '+230 5533 9485', '+23055339485', NULL, 'https://www.google.com/maps/search/?api=1&query=Velvet+Touch+Spa+Cite+Laval+Street+Port+Louis+Mauritius', 'https://share.google/ikeqzlaqs4ZCouNYr', ARRAY['Relaxation Massage','Body Pampering & Scrubs','Deep Tissue Massage','Wellness Therapies'], '[{"day":"Monday - Friday","hours":"10:00 - 17:00"},{"day":"Saturday","hours":"10:00 - 16:00"},{"day":"Sunday","hours":"Closed"}]', false, false, 'active', NULL, 0),
(NULL, 'tranquil-time-wellness', 'Tranquil Time Wellness', 'https://vibe.filesafe.space/1777481850115067753/attachments/903a80b8-07ad-4c04-9680-c24ab4c09b44.jpg', NULL, 'beauty', 'Wellness and massage spa offering treatments such as full-body massage, facial treatments, foot rituals and hot-oil head massage.', 'plaines-wilhems', 'palma', 'Royal Road, Palma / PFC6+Q49, Quatre Bornes, Mauritius', '+230 5830 1552', '+23058301552', NULL, 'https://www.google.com/maps/search/?api=1&query=Tranquil+Time+Wellness+Royal+Road+Palma+Quatre+Bornes+Mauritius', 'https://share.google/Nw1F40E75VaWqwDID', ARRAY['Full-Body Massage','Facial Treatments','Foot Rituals','Hot-Oil Head Massage'], '[{"day":"Monday - Saturday","hours":"09:00 - 20:00"},{"day":"Sunday & Public Holidays","hours":"09:30 - 17:00"}]', false, false, 'active', 5.0, 1),
(NULL, 's-treats-bites', 'S-Treats Bites', 'https://vibe.filesafe.space/1777481850115067753/attachments/4db6109e-c0dc-4dfb-9505-78b0c50b69cb.jpg', NULL, 'restaurants', 'Port Louis food business and restaurant offering delicious snacks, bites and fast comfort meals.', 'port-louis', 'port-louis', '22 Volcy Pougnet Street (ex-rue Madame), Port Louis, Mauritius', '+230 5923 7416', '+23059237416', NULL, 'https://www.google.com/maps/search/?api=1&query=S-Treats+Bites+22+Volcy+Pougnet+Street+Port+Louis+Mauritius', 'https://g.page/r/CZCdS5MdvuerEBM/review', ARRAY['Fast Food & Snacks','Takeaway & Dine-in','Local Street Food & Bites','Beverages'], '[{"day":"Monday - Saturday","hours":"17:00 - 22:00"},{"day":"Sunday","hours":"Closed"}]', false, false, 'active', 5.0, 1);

-- ── user_roles ───────────────────────────────────────────
CREATE TABLE public.user_roles (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  PRIMARY KEY (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_roles self read" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);