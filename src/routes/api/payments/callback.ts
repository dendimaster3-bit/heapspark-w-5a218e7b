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

        // ── Phase 2C: apply membership perks (founding status, Premium perks) ──
        try {
          const { data: fullPayment } = await supabaseAdmin
            .from("payments")
            .select("product_type, product_ref, business_id")
            .eq("id", paymentId)
            .maybeSingle();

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
            const { processPaidMembershipPerks } =
              await import("@/lib/phase2c.server");
            await processPaidMembershipPerks(
              fullPayment.business_id,
              plan,
              billingCycle,
              0,
            );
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

        return Response.json({ ok: true, status: "paid" });
      },
    },
  },
});
