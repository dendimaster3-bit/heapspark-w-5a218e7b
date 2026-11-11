-- ============================================================
-- Phase 9: notifications table
-- ============================================================

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event text NOT NULL,                 -- e.g. new-review, new-feedback, new-applicant, payment-received, approval-needed
  title text NOT NULL,
  body text,
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users update own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "service write notifications" ON public.notifications
  FOR ALL TO service_role USING (true);

CREATE INDEX idx_notifications_user_unread ON public.notifications (user_id, read, created_at DESC);
CREATE INDEX idx_notifications_created_at ON public.notifications (created_at DESC);

-- Add email-notification columns to settings (global toggle) and profiles (per-user/per-event)
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS email_notifications_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS email_notifications_token text;

-- Per-user email opt-outs stored as a jsonb map of event -> boolean (true = email ON)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_prefs jsonb NOT NULL DEFAULT '{}'::jsonb;