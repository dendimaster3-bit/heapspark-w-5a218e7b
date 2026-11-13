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
      // Support both POST (with header) and GET (with query param) so any
      // external scheduler works without fighting method restrictions.
      POST: handleCron,
      GET: handleCron,
    },
  },
});

async function handleCron({ request }: { request: Request }) {
  const url = new URL(request.url);
  const secret =
    request.headers.get("x-cron-secret") || url.searchParams.get("secret");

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
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  let reminders = 0;
  let lapsed = 0;

  try {
    // 1. Renewal reminders: memberships expiring within 7 days.
    // Batch fetch all expiring memberships in one query.
    const { data: expiring } = await supabaseAdmin
      .from("memberships")
      .select("id, business_id, expires_at")
      .eq("status", "active")
      .gte("expires_at", now.toISOString())
      .lte("expires_at", sevenDays.toISOString());

    if (expiring && expiring.length > 0) {
      // Batch fetch all related businesses in one query.
      const businessIds = expiring.map((m) => m.business_id);
      const { data: businesses } = await supabaseAdmin
        .from("businesses")
        .select("id, owner_id, name")
        .in("id", businessIds);

      const businessMap = new Map(
        (businesses || []).map((b: any) => [b.id, b]),
      );

      for (const m of expiring) {
        const b = businessMap.get(m.business_id) as
          { owner_id: string | null; name: string } | undefined;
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
      .select("id, business_id")
      .eq("status", "active")
      .lt("expires_at", thirtyDaysAgo.toISOString());

    if (lapsedRows && lapsedRows.length > 0) {
      // Batch update all lapsed memberships in one query.
      const lapsedIds = lapsedRows.map((m) => m.id);
      await supabaseAdmin
        .from("memberships")
        .update({ status: "lapsed" })
        .in("id", lapsedIds);

      // Batch pause open jobs for all lapsed businesses.
      const lapsedBusinessIds = lapsedRows.map((m) => m.business_id);
      await supabaseAdmin
        .from("jobs")
        .update({ status: "paused" })
        .in("business_id", lapsedBusinessIds)
        .eq("status", "open");

      lapsed = lapsedRows.length;
    }

    // 3. Superadmin daily summary.
    await notifySuperadmins({
      event: "daily-summary",
      title: "Daily summary",
      body: `${reminders} renewal reminder(s) sent, ${lapsed} membership(s) lapsed.`,
      link: "/dashboard",
    });

    // 4. Phase 11: referral overdue checks + release available rewards.
    let overdueReferrals = 0;
    let releasedRewards = 0;
    try {
      const { checkOverdueReferrals, releaseAvailableRewards } =
        await import("@/lib/referral-rewards.server");
      overdueReferrals = await checkOverdueReferrals();
      releasedRewards = await releaseAvailableRewards();
    } catch (refErr) {
      console.error("[cron/daily] referral checks failed", refErr);
    }

    return Response.json({
      ok: true,
      reminders,
      lapsed,
      overdueReferrals,
      releasedRewards,
    });
  } catch (err) {
    console.error("[cron/daily] failed", err);
    return Response.json(
      { ok: false, error: "Cron job failed" },
      { status: 500 },
    );
  }
}
