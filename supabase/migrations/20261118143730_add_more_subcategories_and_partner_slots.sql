INSERT INTO public.subcategories (category_slug, name, slug, sort_order) VALUES
  -- Restaurants & Food
  ('restaurants', 'Pizza & Italian', 'pizza-italian', 7),
  ('restaurants', 'Seafood', 'seafood', 8),
  ('restaurants', 'Burgers & Fast Food', 'burgers-fast-food', 9),
  ('restaurants', 'Fine Dining', 'fine-dining', 10),
  ('restaurants', 'Coffee Shops', 'coffee-shops', 11),
  ('restaurants', 'Halal Food', 'halal-food', 12),
  -- Beauty & Wellness
  ('beauty', 'Tattoo & Piercing', 'tattoo-piercing', 7),
  ('beauty', 'Eyebrow & Lash Studios', 'eyebrow-lash', 8),
  ('beauty', 'Holistic Health & Ayurveda', 'holistic-ayurveda', 9),
  ('beauty', 'Perfumes & Cosmetics', 'perfumes-cosmetics', 10),
  -- Automotive
  ('automotive', 'Auto Electrician & AC', 'auto-electrician-ac', 7),
  ('automotive', 'Towing & Recovery', 'towing-recovery', 8),
  ('automotive', 'Motorcycle Repair & Gear', 'motorcycle-repair-gear', 9),
  ('automotive', 'Car Audio & Accessories', 'car-audio-accessories', 10),
  -- Home Services
  ('home-services', 'Solar Water & Energy', 'solar-water-energy', 7),
  ('home-services', 'Locksmiths', 'locksmiths', 8),
  ('home-services', 'Appliance Repair', 'appliance-repair', 9),
  ('home-services', 'Interior Decorators', 'interior-decorators', 10),
  ('home-services', 'Waterproofing & Roofing', 'waterproofing-roofing', 11),
  -- Construction & Trades
  ('construction', 'Ironmongery & Welding', 'ironmongery-welding', 7),
  ('construction', 'Civil Engineering', 'civil-engineering', 8),
  ('construction', 'Swimming Pools & Spas', 'swimming-pools-spas', 9),
  ('construction', 'Building Materials', 'building-materials', 10),
  -- Health & Medical
  ('health', 'Paediatricians', 'paediatricians', 7),
  ('health', 'Cardiologists & Specialists', 'specialists-doctors', 8),
  ('health', 'Veterinary Clinics', 'veterinary-clinics', 9),
  ('health', 'Optical & Hearing Aid', 'optical-hearing-aid', 10),
  -- Professional Services
  ('professional-services', 'Private Investigators & Security', 'security-services', 8),
  ('professional-services', 'Recruitment & HR', 'recruitment-hr', 9),
  ('professional-services', 'Real Estate Valuers', 'real-estate-valuers', 10),
  ('professional-services', 'Graphic & UI/UX Designers', 'graphic-ui-design', 11),
  -- Shopping & Retail
  ('shopping', 'Organic & Health Stores', 'organic-health-stores', 7),
  ('shopping', 'Sporting Goods & Equipment', 'sporting-goods', 8),
  ('shopping', 'Pet Supplies', 'pet-supplies', 9),
  ('shopping', 'Bookstores & Stationery', 'bookstores-stationery', 10),
  ('shopping', 'Wine & Spirits', 'wine-spirits', 11),
  -- Fitness & Sports
  ('fitness', 'CrossFit & Functional Training', 'crossfit', 7),
  ('fitness', 'Swimming & Aquatic Lessons', 'swimming-lessons', 8),
  ('fitness', 'Tennis & Padel Courts', 'tennis-padel', 9),
  ('fitness', 'Nutritionists & Dietitians', 'nutritionists-dietitians', 10),
  -- Hotels & Accommodation
  ('hotels', 'Eco Lodges & Glamping', 'eco-lodges-glamping', 5),
  ('hotels', 'Beachfront Bungalows', 'beachfront-bungalows', 6),
  ('hotels', 'Hostels & Budget Stays', 'hostels-budget-stays', 7),
  -- Tourism & Activities
  ('tourism', 'Quad & Buggy Adventures', 'quad-buggy-adventures', 6),
  ('tourism', 'Big Game Fishing', 'big-game-fishing', 7),
  ('tourism', 'Helicopter & Scenic Flights', 'helicopter-flights', 8),
  ('tourism', 'Golf Courses & Clubs', 'golf-courses', 9),
  ('tourism', 'Cultural Heritage & Museums', 'cultural-heritage-museums', 10),
  -- Education & Training
  ('education', 'Daycare & Kindergartens', 'daycare-kindergartens', 7),
  ('education', 'Cooking & Pastry Classes', 'cooking-classes', 8),
  ('education', 'Coding & Robotics for Kids', 'coding-robotics-kids', 9),
  ('education', 'Professional Certifications', 'professional-certifications', 10),
  -- Technology
  ('technology', 'Smart Home & Automation', 'smart-home-automation', 6),
  ('technology', 'POS & Payment Solutions', 'pos-payment-solutions', 7),
  ('technology', 'Cybersecurity Services', 'cybersecurity-services', 8),
  ('technology', 'Cloud & Hosting Providers', 'cloud-hosting', 9),
  -- Real Estate
  ('real-estate', 'Commercial Property & Offices', 'commercial-property', 5),
  ('real-estate', 'Luxury Villas & IRS', 'luxury-villas-irs', 6),
  ('real-estate', 'Short Term & Holiday Rentals', 'short-term-rentals', 7),
  ('real-estate', 'Coworking Spaces', 'coworking-spaces', 8),
  -- Financial Services
  ('financial', 'Leasing & Car Finance', 'leasing-finance', 6),
  ('financial', 'Wealth & Asset Management', 'wealth-management', 7),
  ('financial', 'Cryptocurrency & Fintech', 'fintech-crypto', 8),
  ('financial', 'Debt & Tax Advisors', 'tax-advisors', 9),
  -- Events & Entertainment
  ('events', 'Catering Equipment Hire', 'catering-equipment-hire', 7),
  ('events', 'Fireworks & Special Effects', 'fireworks-fx', 8),
  ('events', 'MC & Hosts', 'mc-hosts', 9),
  ('events', 'Photo Booths', 'photo-booths', 10),
  -- Other Local Services
  ('other', 'Daycares & Creches', 'daycares-creches', 6),
  ('other', 'Security Systems & Guards', 'security-guards-alarms', 7),
  ('other', 'Printing & Signage', 'printing-signage', 8),
  ('other', 'Tailoring & Alterations', 'tailoring-alterations', 9),
  ('other', 'Car Detailing & Wrap', 'car-detailing-wrap', 10)
ON CONFLICT (category_slug, slug) DO NOTHING;

-- Insert partner_slots for any subcategory that doesn't have one
INSERT INTO public.partner_slots (category_slug, subcategory_id, subcategory_slug, subcategory_name, status)
SELECT s.category_slug, s.id, s.slug, s.name, 'available'
FROM public.subcategories s
WHERE NOT EXISTS (
  SELECT 1 FROM public.partner_slots ps WHERE ps.subcategory_id = s.id
);