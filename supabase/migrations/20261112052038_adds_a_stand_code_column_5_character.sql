-- Add a 5-character stand code to businesses so admins can recognise
-- which physical review stand (QR plate / NFC stand) belongs to which business.
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS stand_code text;

-- Constrain to exactly 5 characters when set.
ALTER TABLE public.businesses
  DROP CONSTRAINT IF EXISTS businesses_stand_code_len;
ALTER TABLE public.businesses
  ADD CONSTRAINT businesses_stand_code_len
  CHECK (stand_code IS NULL OR char_length(stand_code) = 5);

-- Owners can already UPDATE their own businesses row through the existing
-- owner RLS policy, but we want stand_code to be admin-set only.
-- Add an RLS policy denying owners from writing stand_code directly is not
-- expressible at column level in Postgres RLS, so we rely on the app:
-- the owner dashboard will not show an editor for stand_code, and only the
-- admin server function (service_role, bypasses RLS) writes it.

-- Grant remains unchanged: authenticated already have SELECT on businesses.
-- service_role already has ALL. No new grants needed.

COMMENT ON COLUMN public.businesses.stand_code IS
  'Short 5-character code printed on the physical review stand so admins can match a stand to this business. Admin-set only.';