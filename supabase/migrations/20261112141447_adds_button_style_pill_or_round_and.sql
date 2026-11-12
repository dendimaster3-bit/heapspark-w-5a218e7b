ALTER TABLE public.widget_settings
  ADD COLUMN IF NOT EXISTS button_style text NOT NULL DEFAULT 'pill',
  ADD COLUMN IF NOT EXISTS icon text NOT NULL DEFAULT 'chat';

COMMENT ON COLUMN public.widget_settings.button_style IS 'pill | round — floating button shape';
COMMENT ON COLUMN public.widget_settings.icon IS 'chat | message | star | feedback — icon shown in the floating button';