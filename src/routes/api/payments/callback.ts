import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { verifyCallbackToken } from "@/lib/businesses.functions";

/**
 * Payment callback endpoint.
 *
 * After the CRM checkout succeeds, the client POSTs { paymentId, orderId, token }
 * here. We verify the HMAC token (PAYMENT_CALLBACK_SECRET) with timingSafeEqual,
 * then mark the payment paid via the admin client (bypasses RLS — the client
 * cannot update payments.status directly).
 *
 * Business activation still requires superadmin approval after payment.
 */
const callbackSchema = z.object({
  paymentId: z.string().uuid(),
  orderId: z.string().min(1).max(200),
  token: z.string().min(16).max(128),
});

export const Route = createFileRoute("/api/payments/callback")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json(
            { ok: false, error: "Invalid JSON body" },
            { status: 400 },
          );
        }

        const parsed = callbackSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { ok: false, error: "Invalid request payload" },
            { status: 400 },
          );
        }

        const { paymentId, orderId, token } = parsed.data;

        // Verify the HMAC token (constant-time).
        if (!verifyCallbackToken(paymentId, token)) {
          return Response.json(
            { ok: false, error: "Invalid callback token" },
            { status: 401 },
          );
        }

        // Mark the payment paid via the admin client (bypasses RLS).
        const { supabaseAdmin } =
          await import("@/integrations/supabase/client.server");

        // Only update if still pending (idempotent).
        const { data: payment, error: readErr } = await supabaseAdmin
          .from("payments")
          .select("id, status")
          .eq("id", paymentId)
          .maybeSingle();

        if (readErr || !payment) {
          return Response.json(
            { ok: false, error: "Payment not found" },
            { status: 404 },
          );
        }

        if (payment.status === "paid") {
          return Response.json({ ok: true, status: "paid", alreadyPaid: true });
        }

        const { error: updErr } = await supabaseAdmin
          .from("payments")
          .update({
            status: "paid",
            paid_at: new Date().toISOString(),
            provider_order_id: orderId,
          })
          .eq("id", paymentId);

        if (updErr) {
          console.error("[payments/callback] update failed", updErr.message);
          return Response.json(
            { ok: false, error: "Failed to update payment" },
            { status: 500 },
          );
        }

        // ── Activate the membership now that the payment is paid ──
        // The membership was created as "pending" in createBusiness.
        // Without this, processPaidMembershipPerks (which filters by
        // status='active') silently skips founding status and Blaze perks.
        let fullPayment: {
          product_type: string | null;
          product_ref: unknown;
          business_id: string | null;
        } | null = null;
        try {
          const { data: fp } = await supabaseAdmin
            .from("payments")
            .select("product_type, product_ref, business_id")
            .eq("id", paymentId)
            .maybeSingle();
          fullPayment = fp as {
            product_type: string | null;
            product_ref: unknown;
            business_id: string | null;
          } | null;

          if (
            fullPayment?.product_type === "membership" &&
            fullPayment.business_id
          ) {
            const ref = (fullPayment.product_ref ?? {}) as Record<
              string,
              unknown
            >;
            const plan = String(ref.plan ?? "");
            const billingCycle = String(ref.billing_cycle ?? "monthly");

            // Fetch payment details once (user_id + amount) for activation,
            // credit application, and referral reward.
            const { data: payRow } = await supabaseAdmin
              .from("payments")
              .select("user_id, amount_rs")
              .eq("id", paymentId)
              .maybeSingle();
            const uid = (payRow as { user_id?: string } | null)?.user_id;
            const total = Number(
              (payRow as { amount_rs?: number } | null)?.amount_rs ?? 0,
            );

            // ── Phase 11 §12: apply Heapspark credit first ──
            let creditApplied = 0;
            let fullyPaidByCredit = false;
            try {
              if (uid && total > 0) {
                const { applyCreditToPayment } =
                  await import("@/lib/credit.server");
                const res = await applyCreditToPayment(uid, paymentId, total);
                creditApplied = res.creditApplied;
                fullyPaidByCredit = res.remaining <= 0;
                if (fullyPaidByCredit) {
                  await supabaseAdmin
                    .from("payments")
                    .update({ method: "credit" })
                    .eq("id", paymentId);
                }
              }
            } catch (creditErr) {
              console.error(
                "[payments/callback] credit application failed",
                creditErr,
              );
            }

            // Activate the membership: set status, started_at, expires_at.
            // The membership was created as "pending" in createBusiness.
            // Without this, processPaidMembershipPerks (which filters by
            // status='active') silently skips founding status and Blaze perks.
            const now = new Date();
            const expiresAt = new Date(now);
            if (billingCycle === "yearly") {
              expiresAt.setFullYear(expiresAt.getFullYear() + 1);
            } else {
              expiresAt.setMonth(expiresAt.getMonth() + 1);
            }
            await supabaseAdmin
              .from("memberships")
              .update({
                status: "active",
                started_at: now.toISOString(),
                expires_at: expiresAt.toISOString(),
                amount_rs: total,
              })
              .eq("business_id", fullPayment.business_id)
              .eq("status", "pending");

            const { processPaidMembershipPerks } =
              await import("@/lib/phase2c.server");
            await processPaidMembershipPerks(
              fullPayment.business_id,
              plan,
              billingCycle,
              0,
            );

            // ── Phase 16: activate the subscription row (new plans system) ──
            try {
              await supabaseAdmin
                .from("subscriptions")
                .update({
                  status: "active",
                  starts_at: now.toISOString(),
                  renews_at: new Date(
                    now.getTime() + 365 * 24 * 60 * 60 * 1000,
                  ).toISOString(),
                  payment_ref: orderId,
                })
                .eq("business_id", fullPayment.business_id)
                .eq("status", "pending");
            } catch (subErr) {
              console.error(
                "[payments/callback] subscription activation failed",
                subErr,
              );
            }

            // ── Phase 11: referral recurring reward ──
            // Skip when credit pays the membership in full (money part is zero).
            if (!fullyPaidByCredit) {
              try {
                const { processReferralReward } =
                  await import("@/lib/referral-rewards.server");
                await processReferralReward(
                  paymentId,
                  fullPayment.business_id,
                  plan,
                  billingCycle,
                  new Date(),
                );
              } catch (refErr) {
                console.error(
                  "[payments/callback] referral reward failed",
                  refErr,
                );
              }
            }

            // ── Complete a community claim if the business has an approved one ──
            try {
              const { completeClaimOnPayment } =
                await import("@/lib/claim-completion.server");
              const uid2 = (payRow as { user_id?: string } | null)?.user_id;
              if (uid2 && fullPayment.business_id) {
                await completeClaimOnPayment(
                  fullPayment.business_id,
                  uid2,
                );
              }
            } catch (claimErr) {
              console.error(
                "[payments/callback] claim completion failed",
                claimErr,
              );
            }
          }

          // ── Phase 6: sale listing paid → move to pending_review ──
          if (fullPayment?.product_type === "sale_listing") {
            const ref = (fullPayment.product_ref ?? {}) as Record<
              string,
              unknown
            >;
            const listingId = String(ref.listing_id ?? "");
            if (listingId) {
              await supabaseAdmin
                .from("business_sales")
                .update({ status: "pending_review" })
                .eq("id", listingId)
                .eq("status", "pending_payment");
            }
          }

          // ── Phase 2B: ad booking paid → move to pending_approval ──
          if (fullPayment?.product_type === "ad_booking") {
            const ref = (fullPayment.product_ref ?? {}) as Record<
              string,
              unknown
            >;
            const bookingId = String(ref.booking_id ?? "");
            if (bookingId) {
              await supabaseAdmin
                .from("ad_bookings")
                .update({ status: "pending_approval" })
                .eq("id", bookingId)
                .eq("status", "pending_payment");
            }
          }

          // ── Phase 7: launch paid → move to pending_review ──
          if (fullPayment?.product_type === "launch") {
            const ref = (fullPayment.product_ref ?? {}) as Record<
              string,
              unknown
            >;
            const launchId = String(ref.launch_id ?? "");
            if (launchId) {
              await supabaseAdmin
                .from("launches")
                .update({ status: "pending_review" })
                .eq("id", launchId)
                .eq("status", "pending_payment");
            }
          }
        } catch (perksErr) {
          console.error(
            "[payments/callback] perks processing failed",
            perksErr,
          );
        }

        // ── Phase 9: notify superadmin of the payment (in-app + optional email) ──
        try {
          const { notifySuperadmins } =
            await import("@/lib/notifications.server");
          const productType = (fullPayment?.product_type ??
            "payment") as string;
          await notifySuperadmins({
            event: "payment-received",
            title: `Payment received: ${productType}`,
            body: `Order ${orderId} was marked paid.`,
            link: "/dashboard/payments",
          });
          // Anything that now needs approval → also notify.
          if (
            fullPayment?.product_type === "membership" ||
            fullPayment?.product_type === "sale_listing" ||
            fullPayment?.product_type === "launch"
          ) {
            await notifySuperadmins({
              event: "approval-needed",
              title: `Approval needed: ${productType}`,
              body: "A paid item is waiting for review in Moderation.",
              link: "/dashboard/moderation",
            });
          }
        } catch {
          /* never fail a payment callback on a notification error */
        }

        return Response.json({ ok: true, status: "paid" });
      },
    },
  },
});
