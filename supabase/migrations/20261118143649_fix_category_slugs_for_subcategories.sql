UPDATE public.subcategories SET category_slug = 'beauty' WHERE category_slug = 'beauty-wellness';
UPDATE public.subcategories SET category_slug = 'construction' WHERE category_slug = 'construction-trades';
UPDATE public.subcategories SET category_slug = 'health' WHERE category_slug = 'health-medical';
UPDATE public.subcategories SET category_slug = 'hotels' WHERE category_slug = 'hotels-accommodation';
UPDATE public.subcategories SET category_slug = 'tourism' WHERE category_slug = 'tourism-activities';
UPDATE public.subcategories SET category_slug = 'education' WHERE category_slug = 'education-training';
UPDATE public.subcategories SET category_slug = 'financial' WHERE category_slug = 'financial-services';
UPDATE public.subcategories SET category_slug = 'events' WHERE category_slug = 'events-entertainment';
UPDATE public.subcategories SET category_slug = 'other' WHERE category_slug = 'other-local-services';
UPDATE public.subcategories SET category_slug = 'shopping' WHERE category_slug = 'shopping-retail';
UPDATE public.subcategories SET category_slug = 'fitness' WHERE category_slug = 'fitness-sports';

-- Also insert missing slots for any subcategories that don't have one
INSERT INTO public.partner_slots (category_slug, subcategory_id, subcategory_slug, subcategory_name, status)
SELECT s.category_slug, s.id, s.slug, s.name, 'available'
FROM public.subcategories s
WHERE NOT EXISTS (
  SELECT 1 FROM public.partner_slots ps WHERE ps.subcategory_id = s.id
);