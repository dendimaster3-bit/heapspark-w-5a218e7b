alter table public.settings
  add column if not exists whatsapp_channel_members integer default 0,
  add column if not exists whatsapp_channel_broadcast text,
  add column if not exists whatsapp_channel_broadcast_at timestamptz;