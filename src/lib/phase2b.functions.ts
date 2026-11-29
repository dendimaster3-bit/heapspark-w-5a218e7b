/**
 * Phase 2B server functions (thin wrappers).
 * Public reads: districts, localities, ad products, active ad bookings,
 * service plans, referral code lookup.
 * Authed mutations: create ad booking, service order, partner application,
 * contact message, referral code.
 * Admin reads: all service orders, partner applications, contact messages,
 * referrals (superadmin only — checked via has_role).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { makeCallbackToken } from "./businesses.functions";
import {
  fetchActiveAdBookings,
  fetchActiveAuditCount,
  fetchAdProducts,
  fetchAllContactMessages,
  fetchAllPartnerApplications,
  fetchAllReferrals,
  fetchAllServiceOrders,
  fetchDistricts,
  fetchLocalities,
  fetchServicePlans,
  lookupReferralCode,
  type AdBookingRow,
  type AdProductRow,
  type ContactMessageRow,
  type DistrictRow,
  type LocalityRow,
  type PartnerApplicationRow,
  type ReferralRow,
  type ServicePlanRow,
} from "./phase2b.server";

export type {
  AdBookingRow,
  AdProductRow,
  ContactMessageRow,
  DistrictRow,
  LocalityRow,
  PartnerApplicationRow,
  ReferralRow,
  ServicePlanRow,
};

// ── Public reads ──────────────────────────────────────────────
export const getDistricts = createServerFn({ method: "GET" }).handler(
  async () => fetchDistricts(),
);
export const getLocalities = createServerFn({ method: "GET" }).handler(
  async () => fetchLocalities(),
);
export const getAdProducts = createServerFn({ method: "GET" }).handler(
  async () => fetchAdProducts(),
);
export const getActiveAdBookings = createServerFn({ method: "GET" }).handler(
  async () => fetchActiveAdBookings(),
);
export const getActiveAuditCount = createServerFn({ method: "GET" }).handler(
  async () => fetchActiveAuditCount(),
);
export const getServicePlans = createServerFn({ method: "GET" }).handler(
  async () => fetchServicePlans(),
);

const codeSchema = z.object({ code: z.string().min(3).max(20) });
export const getReferralCode = createServerFn({ method: "GET" })
  .validator((d) => codeSchema.parse(d))
  .handler(async ({ data }) => lookupReferralCode(data.code));

// ── Authed: create ad booking + payment ───────────────────────
const createAdBookingSchema = z.object({
  product_slug: z.enum([
    "main_ad_spot",
    "featured_business",
    "premium_category_spot",
  ]),
  business_id: z.string().uuid().optional(),
  position: z.enum(["left", "right", "any"]).optional(),
  slot_index: z.number().int().min(1).max(5).optional(),
  category_slug: z.string().max(120).optional(),
  creative: z
    .object({
      business_name: z.string().max(120).optional(),
      tagline: z.string().max(200).optional(),
      destination_url: z.string().max(500).optional(),
      logo: z.string().url().max(500).optional(),
      badge: z.string().max(60).optional(),
    })
    .optional(),
});

export type CreateAdBookingResult = {
  bookingId: string;
  paymentId: string | null;
  callbackToken: string | null;
  amountRs: number;
};

export const createAdBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createAdBookingSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;

    // price from ad_products (sourced from settings)
    const { data: product, error: pErr } = await supabase
      .from("ad_products")
      .select("slug, price_rs, billing, slots_total")
      .eq("slug", data.product_slug)
      .maybeSingle();
    if (pErr || !product) {
      throw new Error("Ad product not found.");
    }
    let amountRs = Number(product.price_rs);

    // Phase 2C: apply ad_discount_pct from plan features if a business is linked
    if (data.business_id) {
      const { canUse, limit } = await import("./features.server");
      const appliesDiscount =
        data.product_slug === "main_ad_spot" ||
        data.product_slug === "premium_category_spot";
      if (appliesDiscount) {
        const pct = await limit(data.business_id, "ad_discount_pct");
        if (pct !== null && pct > 0) {
          amountRs = Math.round(amountRs * (1 - pct / 100));
        }
      }
    }

    // insert booking (pending_payment)
    const { data: booking, error: bErr } = await supabase
      .from("ad_bookings")
      .insert({
        user_id: userId,
        business_id: data.business_id ?? null,
        product_slug: data.product_slug,
        position: data.position === "any" ? null : (data.position ?? null),
        slot_index: data.slot_index ?? null,
        category_slug: data.category_slug ?? null,
        creative: (data.creative as Json) ?? null,
        status: "pending_payment",
      })
      .select("id")
      .single();
    if (bErr || !booking) {
      throw new Error(`Failed to create ad booking: ${bErr?.message}`);
    }

    // create payment row
    const { data: payment, error: payErr } = await supabase
      .from("payments")
      .insert({
        user_id: userId,
        business_id: data.business_id ?? null,
        product_type: "ad_booking",
        product_ref: {
          product_slug: data.product_slug,
          booking_id: booking.id,
          position: data.position ?? null,
          slot_index: data.slot_index ?? null,
          category_slug: data.category_slug ?? null,
        },
        amount_rs: amountRs,
        status: "pending",
        provider: "CRM",
      })
      .select("id")
      .single();
    if (payErr || !payment) {
      throw new Error(`Failed to create payment: ${payErr?.message}`);
    }

    // link payment to booking
    await supabase
      .from("ad_bookings")
      .update({ payment_id: payment.id })
      .eq("id", booking.id);

    return {
      bookingId: booking.id,
      paymentId: payment.id,
      callbackToken: makeCallbackToken(payment.id),
      amountRs,
    } satisfies CreateAdBookingResult;
  });

// ── Authed: create service order (website or audit) + payment ─
const createServiceOrderSchema = z.object({
  kind: z.enum(["website", "audit"]),
  plan_slug: z.string().max(60), // 1-page | 5-page | audit_business
  business_id: z.string().uuid().optional(),
  contact_name: z.string().max(120).optional(),
  contact_email: z.string().email().max(200).optional(),
  contact_phone: z.string().max(60).optional(),
  details: z.record(z.string(), z.unknown()).optional(),
});

export type CreateServiceOrderResult = {
  orderId: string;
  paymentId: string | null;
  callbackToken: string | null;
  amountRs: number;
};

export const createServiceOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createServiceOrderSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;

    // price: website -> service_plans (monthly + setup first month); audit -> ad_products
    let amountRs = 0;
    let usedAuditCredit = false;
    if (data.kind === "website") {
      const { data: plan, error: plErr } = await supabase
        .from("service_plans")
        .select("monthly_rs, setup_rs")
        .eq("slug", data.plan_slug)
        .maybeSingle();
      if (plErr || !plan) {
        throw new Error("Service plan not found.");
      }
      amountRs = Number(plan.monthly_rs) + Number(plan.setup_rs);
    } else {
      // Audit: check if the linked business has an unused audit credit
      // (Blaze grants 1 per month). If so, consume it and waive the fee.
      if (data.business_id) {
        const { supabaseAdmin } =
          await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as unknown as typeof supabase;
        const { data: creditRows } = await db
          .from("credits")
          .select("id, amount")
          .eq("business_id", data.business_id)
          .eq("kind", "audit");
        let auditCredits = 0;
        let auditCreditId: string | null = null;
        if (creditRows) {
          for (const r of creditRows as { id: string; amount: number }[]) {
            auditCredits += r.amount;
            if (r.amount > 0 && !auditCreditId) auditCreditId = r.id;
          }
        }
        if (auditCredits > 0 && auditCreditId) {
          usedAuditCredit = true;
          await db
            .from("credits")
            .update({ amount: 0, reason: "audit_credit_used" })
            .eq("id", auditCreditId);
        }
      }

      if (!usedAuditCredit) {
        const { data: prod, error: prErr } = await supabase
          .from("ad_products")
          .select("price_rs")
          .eq("slug", "audit_business")
          .maybeSingle();
        if (prErr || !prod) {
          throw new Error("Audit product not found.");
        }
        amountRs = Number(prod.price_rs);
      }
    }

    const { data: order, error: oErr } = await supabase
      .from("service_orders")
      .insert({
        user_id: userId,
        kind: data.kind,
        plan_slug: data.plan_slug,
        business_id: data.business_id ?? null,
        contact_name: data.contact_name ?? null,
        contact_email: data.contact_email ?? null,
        contact_phone: data.contact_phone ?? null,
        details: (data.details as Json) ?? null,
        status: "new",
      })
      .select("id")
      .single();
    if (oErr || !order) {
      throw new Error(`Failed to create order: ${oErr?.message}`);
    }

    // When an audit credit is used, mark the order as paid (no checkout needed).
    if (usedAuditCredit) {
      await supabase
        .from("service_orders")
        .update({ status: "paid", payment_id: null })
        .eq("id", order.id);
      return {
        orderId: order.id,
        paymentId: null,
        callbackToken: null,
        amountRs: 0,
      } satisfies CreateServiceOrderResult;
    }

    const { data: payment, error: payErr } = await supabase
      .from("payments")
      .insert({
        user_id: userId,
        business_id: data.business_id ?? null,
        product_type: data.kind === "website" ? "service_website" : "audit",
        product_ref: {
          kind: data.kind,
          plan_slug: data.plan_slug,
          order_id: order.id,
        },
        amount_rs: amountRs,
        status: "pending",
        provider: "CRM",
      })
      .select("id")
      .single();
    if (payErr || !payment) {
      throw new Error(`Failed to create payment: ${payErr?.message}`);
    }

    await supabase
      .from("service_orders")
      .update({ payment_id: payment.id })
      .eq("id", order.id);

    return {
      orderId: order.id,
      paymentId: payment.id,
      callbackToken: makeCallbackToken(payment.id),
      amountRs,
    } satisfies CreateServiceOrderResult;
  });

// ── Authed: create partner application ─────────────────────────
const createPartnerSchema = z.object({
  kind: z.enum(["founding_partner", "talk_to_us"]),
  full_name: z.string().min(1).max(120),
  business_name: z.string().max(120).optional(),
  category_slug: z.string().max(120).optional(),
  phone: z.string().max(60).optional(),
  email: z.string().email().max(200).optional(),
  website: z.string().max(500).optional(),
  message: z.string().max(2000).optional(),
});

export const createPartnerApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createPartnerSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("partner_applications")
      .insert({
        user_id: userId,
        kind: data.kind,
        full_name: data.full_name,
        business_name: data.business_name ?? null,
        category_slug: data.category_slug ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        website: data.website ?? null,
        message: data.message ?? null,
        status: "new",
      })
      .select("id")
      .single();
    if (error || !row) {
      throw new Error(`Failed to save application: ${error?.message}`);
    }
    return { id: row.id };
  });

// ── Authed: create contact message ────────────────────────────
const createContactSchema = z.object({
  first_name: z.string().max(120).optional(),
  last_name: z.string().max(120).optional(),
  email: z.string().email().max(200).optional(),
  phone: z.string().max(60).optional(),
  message: z.string().min(1).max(5000),
});

export const createContactMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createContactSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("contact_messages")
      .insert({
        user_id: userId,
        first_name: data.first_name ?? null,
        last_name: data.last_name ?? null,
        email: data.email ?? null,
        phone: data.phone ?? null,
        message: data.message,
        status: "new",
      })
      .select("id")
      .single();
    if (error || !row) {
      throw new Error(`Failed to save message: ${error?.message}`);
    }
    return { id: row.id };
  });

// ── Authed: create referral code ──────────────────────────────
export const createReferralCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    // check existing
    const { data: existing } = await supabase
      .from("referral_codes")
      .select("code")
      .eq("user_id", userId)
      .maybeSingle();
    if (existing) {
      return { code: existing.code as string };
    }

    // generate unique code
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    let attempts = 0;
    while (attempts < 10) {
      code = "HS-";
      for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      const { data: dup } = await supabase
        .from("referral_codes")
        .select("code")
        .eq("code", code)
        .maybeSingle();
      if (!dup) break;
      attempts++;
    }

    const { data: row, error } = await supabase
      .from("referral_codes")
      .insert({ user_id: userId, code })
      .select("code")
      .single();
    if (error || !row) {
      throw new Error(`Failed to create referral code: ${error?.message}`);
    }
    return { code: row.code as string };
  });

// ── Authed: my referral code + my referrals ───────────────────
export const getMyReferralCode = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data } = await supabase
      .from("referral_codes")
      .select("code, created_at")
      .eq("user_id", userId)
      .maybeSingle();
    return (data as { code: string; created_at: string } | null) ?? null;
  });

export const getMyReferrals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("referrals")
      .select(
        "id, referrer_user_id, referred_user_id, referred_business_id, referral_code, status, created_at",
      )
      .eq("referrer_user_id", userId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[phase2b] getMyReferrals", error.message);
      return [];
    }
    return (data ?? []) as unknown as ReferralRow[];
  });

// ── Admin reads (superadmin only) ─────────────────────────────
async function requireSuperadmin(userId: string) {
  const { isSuperadmin } = await import("./phase2c.server");
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

export const adminGetServiceOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllServiceOrders();
  });

export const adminGetPartnerApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllPartnerApplications();
  });

export const adminGetContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllContactMessages();
  });

export const adminGetReferrals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllReferrals();
  });
