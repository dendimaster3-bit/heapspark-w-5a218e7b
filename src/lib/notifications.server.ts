/**
 * Phase 9 notifications server helpers.
 * In-app notifications always created; email is optional and gated by settings.
 */
import type { Json } from "@/integrations/supabase/types";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  event: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
}

/**
 * Create an in-app notification for a user. Always succeeds (in-app alerts stay on).
 * If email is enabled globally and the user hasn't opted out of this event,
 * also trigger the HighLevel email step (silently skipped on any failure).
 */
export async function notify(opts: {
  userId: string;
  event: string;
  title: string;
  body?: string;
  link?: string;
}): Promise<void> {
  const db = await adminClient();
  await db.from("notifications").insert({
    user_id: opts.userId,
    event: opts.event,
    title: opts.title,
    body: opts.body ?? null,
    link: opts.link ?? null,
  });

  // Email step — best effort, never throws.
  try {
    await maybeSendEmail(opts);
  } catch {
    /* silent */
  }
}

/** Notify every superadmin (in-app + email). */
export async function notifySuperadmins(opts: {
  event: string;
  title: string;
  body?: string;
  link?: string;
}): Promise<void> {
  const db = await adminClient();
  const { data: roles } = await db
    .from("user_roles")
    .select("user_id")
    .eq("role", "superadmin");
  if (!roles) return;
  for (const r of roles as { user_id: string }[]) {
    await notify({ ...opts, userId: r.user_id });
  }
}

async function maybeSendEmail(opts: {
  userId: string;
  event: string;
  title: string;
  body?: string;
}): Promise<void> {
  const db = await adminClient();
  const { data: settings } = await db
    .from("settings")
    .select("email_notifications_enabled")
    .eq("id", 1)
    .maybeSingle();
  const s = settings as { email_notifications_enabled?: boolean } | null;
  if (!s?.email_notifications_enabled) return;
  // CRM private integration token — kept in Secrets, read at call time.
  const token = process.env.CRM_PRIVATE_TOKEN;
  if (!token) return; // no token in Secrets → skip silently

  // Check user's per-event email preference (default ON).
  const { data: profile } = await db
    .from("profiles")
    .select("email_prefs, full_name")
    .eq("id", opts.userId)
    .maybeSingle();
  const p = profile as {
    email_prefs?: Json | null;
    full_name?: string | null;
  } | null;
  const prefs = (p?.email_prefs ?? {}) as Record<string, boolean>;
  // explicit false = opted out
  if (prefs[opts.event] === false) return;

  // Resolve the recipient email from auth.users via the auth admin API.
  let email: string | null = null;
  try {
    const { data: authUser } = await db.auth.admin.getUserById(opts.userId);
    email = authUser?.user?.email ?? null;
  } catch {
    /* ignore */
  }
  if (!email) return;

  await sendHighLevelEmail({
    token,
    email,
    fullName: p?.full_name ?? undefined,
    event: opts.event,
    title: opts.title,
    body: opts.body,
  });
}

interface SendEmailArgs {
  token: string;
  email: string;
  fullName?: string;
  event: string;
  title: string;
  body?: string;
}

/**
 * Create/update the person as a contact, fill custom fields with the event
 * details, and add the tag hs-<event>. The user's HighLevel workflows (one
 * per tag) send the branded email via Send Email. Never called from the browser.
 */
async function sendHighLevelEmail(args: SendEmailArgs): Promise<void> {
  const locationId = import.meta.env.VITE_GHL_LOCATION_ID;
  // Fallback to the connected integration location id if env not set.
  const locId = locationId ?? "0EcSh6i97ofu8mXauM0m";
  const tag = `hs-${args.event}`;

  // 1. Upsert contact with custom fields carrying the event details.
  const upsertRes = await fetch(
    `https://services.leadconnectorhq.com/contacts/upsert`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${args.token}`,
        "Content-Type": "application/json",
        Version: "2021-07-28",
      },
      body: JSON.stringify({
        locationId: locId,
        email: args.email,
        firstName: args.fullName ?? undefined,
        customField: {
          hs_event: args.event,
          hs_title: args.title,
          hs_body: (args.body ?? "").slice(0, 500),
        },
      }),
    },
  );
  if (!upsertRes.ok) return;
  const upsertJson = (await upsertRes.json()) as { contact?: { id?: string } };
  const contactId = upsertJson.contact?.id;
  if (!contactId) return;

  // 2. Add the hs-<event> tag — the matching workflow sends the email.
  await fetch(
    `https://services.leadconnectorhq.com/contacts/${contactId}/tags`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${args.token}`,
        "Content-Type": "application/json",
        Version: "2021-07-28",
      },
      body: JSON.stringify({ locationId: locId, tags: [tag] }),
    },
  );
}

// ── Per-user read helpers (RLS-scoped via the caller's supabase client) ──

export async function fetchMyNotifications(
  userId: string,
): Promise<NotificationRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("notifications")
    .select("id, user_id, event, title, body, link, read, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return [];
  return (data ?? []) as unknown as NotificationRow[];
}

export async function markNotificationRead(
  userId: string,
  id: string,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("notifications")
    .update({ read: true })
    .eq("id", id)
    .eq("user_id", userId);
}

export async function markAllRead(userId: string): Promise<void> {
  const db = await adminClient();
  await db
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("read", false);
}

export async function setEmailPrefs(
  userId: string,
  prefs: Record<string, boolean>,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("profiles")
    .update({ email_prefs: prefs as unknown as NonNullable<Json> })
    .eq("id", userId);
}
