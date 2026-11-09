-- Add a gallery column to store business photo URLs (beyond logo/cover).
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS gallery text[];