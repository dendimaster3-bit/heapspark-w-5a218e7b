/**
 * Create a business listing from the "List Your Business" form.
 * Authed server fn: inserts the business (status pending), a membership
 * (status pending), and a payment row (status pending) when a paid plan is
 * chosen. Returns the payment id + an HMAC callback token so the client can
 * mark the payment paid after the CRM checkout succeeds.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  makeCallbackToken as makeCallbackTokenServer,
  verifyCallbackToken as verifyCallbackTokenServer,
} from "./businesses-crypto.server";

export type Plan = "free" | "spark" | "blaze";
export type BillingCycle = "monthly" | "yearly";

const createBusinessSchema = z.object({
  name: z.string().min(2).max(120),
  category_slug: z.string().min(1).max(120),
  district_slug: z.string().min(1).max(120),
  locality_slug: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  address: z.string().max(300).optional(),
  phone: z.string().max(60).optional(),
  whatsapp: z.string().max(60).optional(),
  email: z.string().email().max(200).optional(),
  website: z.string().url().max(300).optional(),
  google_maps_url: z.string().url().max(500).optional(),
  google_review_link: z.string().url().max(500).optional(),
  services: z.array(z.string().max(120)).max(30).optional(),
  products: z.array(z.string().max(120)).max(30).optional(),
  social: z
    .object({
      facebook: z.string().optional(),
      instagram: z.string().optional(),
      linkedin: z.string().optional(),
    })
    .optional(),
  hours: z
    .array(z.object({ day: z.string().max(60), hours: z.string().max(60) }))
    .max(20)
    .optional(),
  promo_offer: z.string().max(300).optional(),
  photos: z.array(z.string().url()).max(24).optional(),
  plan: z.enum(["free", "spark", "blaze"]),
  billing_cycle: z.enum(["monthly", "yearly"]).optional(),
  referral_code: z.string().max(20).optional(),
  hardware_choice: z.enum(["plate-orange", "plate-black", "stand"]).optional(),
  extra_hardware_count: z.number().int().min(0).max(50).optional(),
});

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

export type CreateBusinessResult = {
  businessId: string;
  businessSlug: string;
  paymentId: string | null;
  callbackToken: string | null;
  amountRs: number;
  requiresPayment: boolean;
};

/** Price per extra review stand/plate ordered beyond the one included. */
const EXTRA_HARDWARE_UNIT_RS = 250;

/** Map a plan+cycle to the settings price column. */
function planPriceKey(
  plan: Plan,
  cycle?: BillingCycle,
):
  | keyof {
      spark_monthly_rs: number;
      spark_annual_rs: number;
      blaze_monthly_rs: number;
      blaze_annual_rs: number;
    }
  | null {
  if (plan === "spark")
    return cycle === "yearly" ? "spark_annual_rs" : "spark_monthly_rs";
  if (plan === "blaze")
    return cycle === "yearly" ? "blaze_annual_rs" : "blaze_monthly_rs";
  return null;
}

/** Build an HMAC-SHA256 token for a payment id (timingSafeEqual-verified on callback). */
export function makeCallbackToken(paymentId: string): string | null {
  return makeCallbackTokenServer(paymentId);
}

/** Constant-time token verification (used by the /api/payments/callback route). */
export function verifyCallbackToken(paymentId: string, token: string): boolean {
  return verifyCallbackTokenServer(paymentId, token);
}

/** Convert a business name to a URL-safe slug. */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const createBusiness = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createBusinessSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId, claims } = context;

    // ── settings (prices from the table, never hard-coded) ──
    const { data: settings, error: sErr } = await supabase
      .from("settings")
      .select(
        "spark_monthly_rs, spark_annual_rs, blaze_monthly_rs, blaze_annual_rs",
      )
      .eq("id", 1)
      .maybeSingle();
    if (sErr || !settings) {
      throw new Error("Pricing settings unavailable.");
    }

    const priceKey = planPriceKey(data.plan, data.billing_cycle);
    const baseAmount = priceKey
      ? Number((settings as Record<string, unknown>)[priceKey] as string)
      : 0;
    // Extra review stands/plates cost Rs 250 each, added to the membership
    // payment so everything is charged together in one checkout.
    const extras = Math.max(0, data.extra_hardware_count ?? 0);
    const extrasCost = extras * EXTRA_HARDWARE_UNIT_RS;
    const amountRs = baseAmount + extrasCost;
    const requiresPayment =
      (data.plan !== "free" && baseAmount > 0) || extrasCost > 0;

    // ── build a unique slug ──
    const base = slugify(data.name);
    let slug = base || `business-${Date.now()}`;
    // Ensure uniqueness by appending a short suffix if taken.
    const { data: existing } = await supabase
      .from("businesses")
      .select("slug")
      .eq("slug", slug)
      .maybeSingle();
    if (existing) slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;

    // ── insert business (pending). Free plan: no owner payment required. ──
    const { data: business, error: bErr } = await supabase
      .from("businesses")
      .insert({
        owner_id: userId,
        slug,
        name: data.name,
        category_slug: data.category_slug,
        description: data.description ?? null,
        district_slug: data.district_slug,
        locality_slug: data.locality_slug,
        address: data.address ?? null,
        phone: data.phone ?? null,
        whatsapp: data.whatsapp ?? null,
        email: data.email ?? null,
        website: data.website ?? null,
        google_maps_url: data.google_maps_url ?? null,
        google_review_link: data.google_review_link ?? null,
        services: data.services ?? null,
        products: data.products ?? null,
        social: data.social ?? null,
        hours: data.hours ?? null,
        promo_offer: data.promo_offer ?? null,
        logo: data.photos?.[0] ?? null,
        cover: data.photos?.[1] ?? null,
        gallery: data.photos ?? null,
        status: "pending",
        is_claimed: true,
        hardware_choice: data.hardware_choice ?? null,
        extra_hardware_count: extras,
      })
      .select("id, slug")
      .single();
    if (bErr || !business) {
      throw new Error(`Failed to create business: ${bErr?.message}`);
    }

    // ── insert membership (pending) ──
    const { error: mErr } = await supabase.from("memberships").insert({
      business_id: business.id,
      plan: data.plan,
      billing_cycle: data.billing_cycle ?? null,
      status: "pending",
    });
    if (mErr) {
      console.error("[createBusiness] membership insert failed", mErr.message);
    }

    // ── insert payment (pending) when a paid plan ──
    let paymentId: string | null = null;
    let callbackToken: string | null = null;
    if (requiresPayment) {
      const userEmail = (claims?.email as string | undefined) ?? null;
      const { data: payment, error: pErr } = await supabase
        .from("payments")
        .insert({
          business_id: business.id,
          user_id: userId,
          product_type: "membership",
          product_ref: {
            plan: data.plan,
            billing_cycle: data.billing_cycle,
            business_slug: business.slug,
            business_name: data.name,
            hardware_choice: data.hardware_choice ?? null,
            extra_hardware_count: extras,
            extra_hardware_cost_rs: extrasCost,
          },
          amount_rs: amountRs,
          status: "pending",
          provider: "CRM",
          // store buyer email for reconciliation
        })
        .select("id")
        .single();
      if (pErr || !payment) {
        throw new Error(`Failed to create payment: ${pErr?.message}`);
      }
      paymentId = payment.id;
      callbackToken = makeCallbackToken(payment.id);
      // Keep email in product_ref for the callback reconciliation step.
      void userEmail;
    }

    // ── Phase 11: referral attribution ──
    if (data.referral_code) {
      try {
        const { createAttribution } = await import("./referral-core.server");
        await createAttribution(
          business.id,
          userId,
          data.referral_code,
          data.plan,
          data.billing_cycle ?? null,
        );
      } catch (attrErr) {
        console.error("[createBusiness] attribution failed", attrErr);
      }
    }

    return {
      businessId: business.id,
      businessSlug: business.slug,
      paymentId,
      callbackToken,
      amountRs,
      requiresPayment,
    } satisfies CreateBusinessResult;
  });

// ── Phase 2C: superadmin create an unclaimed business (owner_id null, is_claimed false) ──
const adminCreateSchema = z.object({
  name: z.string().min(2).max(120),
  category_slug: z.string().min(1).max(120),
  district_slug: z.string().min(1).max(120),
  locality_slug: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  phone: z.string().max(60).optional(),
  email: z.string().email().max(200).optional(),
  website: z.string().url().max(300).optional(),
  address: z.string().max(300).optional(),
  google_maps_url: z.string().url().max(500).optional(),
});

export const adminCreateUnclaimedBusiness = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => adminCreateSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { userId } = context;
    // superadmin check via admin client (service_role bypasses RLS so the
    // role lookup works regardless of the caller's user_roles visibility).
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const adminDb =
      supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient;
    const { data: isAdmin } = await adminDb.rpc("has_role", {
      _user_id: userId,
      _role: "superadmin",
    });
    if (!isAdmin) throw new Error("Unauthorized: superadmin only.");

    const base = slugify(data.name);
    let slug = base || `business-${Date.now()}`;
    const { data: existing } = await adminDb
      .from("businesses")
      .select("slug")
      .eq("slug", slug)
      .maybeSingle();
    if (existing) slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;

    const { data: business, error } = await adminDb
      .from("businesses")
      .insert({
        owner_id: null,
        slug,
        name: data.name,
        category_slug: data.category_slug,
        description: data.description ?? null,
        district_slug: data.district_slug,
        locality_slug: data.locality_slug,
        address: data.address ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        website: data.website ?? null,
        google_maps_url: data.google_maps_url ?? null,
        status: "active",
        is_claimed: false,
      })
      .select("id, slug")
      .single();

    if (error || !business) {
      throw new Error(`Failed to create unclaimed business: ${error?.message}`);
    }

    // free membership row
    await adminDb.from("memberships").insert({
      business_id: business.id,
      plan: "free",
      status: "active",
    });

    return {
      businessId: business.id,
      businessSlug: business.slug,
    };
  });
