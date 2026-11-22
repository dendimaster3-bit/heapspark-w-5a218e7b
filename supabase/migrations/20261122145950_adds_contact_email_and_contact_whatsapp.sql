-- Add contact columns to jobs
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS contact_whatsapp text;

-- Add contact columns to business_sales
ALTER TABLE public.business_sales
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS contact_whatsapp text;

-- Add contact columns to launches
ALTER TABLE public.launches
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS contact_whatsapp text;