update public.settings
  set whatsapp_channel_members = 247,
      whatsapp_channel_broadcast = 'New: La Bottega Ardissone opened in Port Louis',
      whatsapp_channel_broadcast_at = now()
  where id = 1;