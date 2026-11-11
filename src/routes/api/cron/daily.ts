import { createFileRoute } from "@tanstack/react-router";

/**
 * Phase 9 daily cron route.
 * Called once a day at 08:00 Mauritius time from outside.
 * Requires a shared secret (CRON_SECRET) sent as `x-cron-secret` header.
 *
 * Does time-based work only:
 *  - renewal reminders 7 days before a membership expires
 *  - lapsed memberships after 30 days past expiry (drop to Free features)
 *  - superadmin daily summary notification
 *
 * Launch go-live and archive are worked out from launch_date when pages load,
 * so they never wait for this job.
 */
export const Route = createFileRoute("/api/cron/daily")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = request.headers.get("x-cron-secret");
        const expected = process.env.CRON_SECRET;
        if (!expected || !secret || secret !== expected) {
          return new Response("Unauthorized", { status: 401 });
        }

        const { supabaseAdmin } =
          await import("@/integrations/supabase/client.server");
        const { notify, notifySuperadmins } =
          await import("@/lib/notifications.server");

        const now = new Date();
        const sevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(
          now.getTime() - 30 * 24 * 60 * 60 * 1000,
        );
        let reminders = 0;
        let lapsed = 0;

        try {
          // 1. Renewal reminders: memberships expiring within 7 days.
          const { data: expiring } = await supabaseAdmin
            .from("memberships")
            .select("id, business_id, expires_at")
            .eq("status", "active")
            .gte("expires_at", now.toISOString())
            .lte("expires_at", sevenDays.toISOString());

          if (expiring) {
            for (const m of expiring as {
              id: string;
              business_id: string;
              expires_at: string;
            }[]) {
              const { data: bus } = await supabaseAdmin
                .from("businesses")
                .select("owner_id, name")
                .eq("id", m.business_id)
                .maybeSingle();
              const b = bus as { owner_id: string | null; name: string } | null;
              if (b?.owner_id) {
                await notify({
                  userId: b.owner_id,
                  event: "renewal-reminder",
                  title: `Your membership for ${b.name} renews soon`,
                  body: "Renew to keep your plan features active.",
                  link: "/dashboard/billing",
                });
                reminders++;
              }
            }
          }

          // 2. Lapsed memberships: expired more than 30 days ago → drop to free.
          const { data: lapsedRows } = await supabaseAdmin
            .from("memberships")
            .select("id, business_id, expires_at")
            .eq("status", "active")
            .lt("expires_at", thirtyDaysAgo.toISOString());

          if (lapsedRows) {
            for (const m of lapsedRows as {
              id: string;
              business_id: string;
            }[]) {
              await supabaseAdmin
                .from("memberships")
                .update({ status: "lapsed" })
                .eq("id", m.id);
              // Hide open jobs (not delete) for lapsed businesses.
              await supabaseAdmin
                .from("jobs")
                .update({ status: "paused" })
                .eq("business_id", m.business_id)
                .eq("status", "open");
              lapsed++;
            }
          }

          // 3. Superadmin daily summary.
          await notifySuperadmins({
            event: "daily-summary",
            title: "Daily summary",
            body: `${reminders} renewal reminder(s) sent, ${lapsed} membership(s) lapsed.`,
            link: "/dashboard",
          });
        } catch (err) {
          console.error("[cron/daily] failed", err);
          return Response.json(
            { ok: false, error: "Cron job failed" },
            { status: 500 },
          );
        }

        return Response.json({ ok: true, reminders, lapsed });
      },
    },
  },
});
