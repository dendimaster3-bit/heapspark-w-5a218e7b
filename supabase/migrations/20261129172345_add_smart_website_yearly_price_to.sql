ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS smart_website_yearly_rs numeric DEFAULT 5000;
UPDATE public.settings SET smart_website_yearly_rs = 5000 WHERE id = 1;
UPDATE public.settings SET spark_annual_rs = 500 WHERE id = 1;
UPDATE public.settings SET blaze_annual_rs = 4500 WHERE id = 1;