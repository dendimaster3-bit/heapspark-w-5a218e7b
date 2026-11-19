-- Track the included review hardware choice and any extra units ordered.
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS hardware_choice text,
  ADD COLUMN IF NOT EXISTS extra_hardware_count integer NOT NULL DEFAULT 0;

-- Only allow the known hardware options (or null for legacy/free rows).
ALTER TABLE public.businesses
  DROP CONSTRAINT IF EXISTS businesses_hardware_choice_chk;
ALTER TABLE public.businesses
  ADD CONSTRAINT businesses_hardware_choice_chk
  CHECK (hardware_choice IS NULL OR hardware_choice IN ('plate-orange','plate-black','stand'));

-- Extra units cannot be negative.
ALTER TABLE public.businesses
  DROP CONSTRAINT IF EXISTS businesses_extra_hardware_count_chk;
ALTER TABLE public.businesses
  ADD CONSTRAINT businesses_extra_hardware_count_chk
  CHECK (extra_hardware_count >= 0);

-- Owners can set these when creating their business; admins can edit them.
-- Existing owner INSERT/UPDATE policies already cover new columns, but make
-- the columns explicitly updatable by the owner.
COMMENT ON COLUMN public.businesses.hardware_choice IS
  'Which included review hardware the owner chose: plate-orange, plate-black, or stand.';
COMMENT ON COLUMN public.businesses.extra_hardware_count IS
  'Number of extra review stands/plates ordered beyond the one included with the plan (Rs 250 each).';