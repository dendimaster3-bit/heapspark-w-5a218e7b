ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_notifications boolean NOT NULL DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp_notifications boolean NOT NULL DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS deletion_requested boolean NOT NULL DEFAULT false;

-- Allow users to update their own whatsapp and notification preferences
DROP POLICY IF EXISTS "profiles_owner_update_whatsapp" ON public.profiles;
CREATE POLICY "profiles_owner_update_whatsapp" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);