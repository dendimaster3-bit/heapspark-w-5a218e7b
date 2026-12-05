/**
 * Lightweight WhatsApp channel stats for the community alert banner.
 * Public read (publishable client) — no auth needed.
 * Values come from the settings row so superadmin can keep them in sync.
 */
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

export interface WhatsAppChannelStats {
  members: number;
  broadcast: string | null;
  broadcastAt: string | null;
}

function makePublishableClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const getWhatsAppChannelStats = createServerFn({
  method: "GET",
}).handler(async (): Promise<WhatsAppChannelStats> => {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("settings")
    .select(
      "whatsapp_channel_members, whatsapp_channel_broadcast, whatsapp_channel_broadcast_at",
    )
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    console.error("[whatsapp-channel] getWhatsAppChannelStats", error.message);
    return { members: 0, broadcast: null, broadcastAt: null };
  }
  const row = data as {
    whatsapp_channel_members?: number;
    whatsapp_channel_broadcast?: string | null;
    whatsapp_channel_broadcast_at?: string | null;
  } | null;
  return {
    members: row?.whatsapp_channel_members ?? 0,
    broadcast: row?.whatsapp_channel_broadcast ?? null,
    broadcastAt: row?.whatsapp_channel_broadcast_at ?? null,
  };
});
