/**
 * Feedback reply notification & submission helpers (server-only).
 */
import { addOwnerFeedbackComment as originalAddComment } from "./widget-owner.server";

export async function addOwnerFeedbackCommentAndNotify(
  ownerId: string,
  feedbackId: string,
  body: string,
): Promise<{ ok: boolean }> {
  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );
  // Get feedback item details for notification
  const { data: item } = await supabaseAdmin
    .from("feedback_items")
    .select("id, business_id, user_id, email, title")
    .eq("id", feedbackId)
    .maybeSingle();

  // Perform comment creation through standard owner verification
  const res = await originalAddComment(ownerId, feedbackId, body);

  if (item) {
    const it = item as unknown as {
      business_id: string;
      user_id: string | null;
      email: string | null;
      title: string;
    };
    const { data: bus } = await supabaseAdmin
      .from("businesses")
      .select("name")
      .eq("id", it.business_id)
      .maybeSingle();
    const busName = (bus as unknown as { name: string } | null)?.name ?? "The business";

    void notifyFeedbackAuthorOnReply({
      userId: it.user_id,
      email: it.email,
      businessName: busName,
      replyBody: body,
    });
  }

  return res;
}

export async function notifyFeedbackAuthorOnReply(opts: {
  userId: string | null;
  email: string | null;
  businessName: string;
  replyBody: string;
}): Promise<void> {
  const { notify } = await import("./notifications.server");
  const trimmedReply = opts.replyBody.trim();

  // 1. If signed in user, trigger in-app notification + email via standard user notification flow
  if (opts.userId) {
    await notify({
      userId: opts.userId,
      event: "feedback-reply",
      title: `${opts.businessName} replied to your feedback`,
      body: trimmedReply.slice(0, 300),
      link: "/dashboard/my-feedback",
    });
    return;
  }

  // 2. If guest user with email, send via CRM tag hs-feedback-reply
  if (opts.email) {
    try {
      const { supabaseAdmin } = await import(
        "@/integrations/supabase/client.server"
      );
      const { data: settings } = await supabaseAdmin
        .from("settings")
        .select("email_notifications_enabled")
        .eq("id", 1)
        .maybeSingle();
      const s = settings as { email_notifications_enabled?: boolean } | null;
      const token = process.env.CRM_PRIVATE_TOKEN;

      if (s?.email_notifications_enabled && token) {
        const locationId =
          import.meta.env.VITE_GHL_LOCATION_ID || "0EcSh6i97ofu8mXauM0m";
        const upsertRes = await fetch(
          "https://services.leadconnectorhq.com/contacts/upsert",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              Version: "2021-07-28",
            },
            body: JSON.stringify({
              locationId,
              email: opts.email,
              customField: {
                hs_event: "feedback-reply",
                hs_title: `${opts.businessName} replied to your feedback`,
                hs_body: trimmedReply.slice(0, 500),
              },
            }),
          },
        );

        if (upsertRes.ok) {
          const upsertJson = (await upsertRes.json()) as {
            contact?: { id?: string };
          };
          if (upsertJson.contact?.id) {
            await fetch(
              `https://services.leadconnectorhq.com/contacts/${upsertJson.contact.id}/tags`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                  Version: "2021-07-28",
                },
                body: JSON.stringify({
                  locationId,
                  tags: ["hs-feedback-reply"],
                }),
              },
            );
          }
        }
      }
    } catch {
      /* silent */
    }
  }
}

