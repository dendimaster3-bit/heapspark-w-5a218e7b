CREATE OR REPLACE FUNCTION public.tg_business_widget_settings()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.widget_settings (business_id, public_key)
  VALUES (NEW.id, 'hs_' || substr(md5(random()::text || clock_timestamp()::text || NEW.id::text), 1, 24))
  ON CONFLICT (business_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.tg_business_widget_settings() FROM PUBLIC, anon, authenticated;