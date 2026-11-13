/**
 * Phase 8 admin server functions (thin wrappers).
 * Every function checks superadmin via requireSuperadmin and writes an
 * audit-log row. Reads/writes go through the admin client (service_role).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  addCredits,
  changeBusinessPlan,
  extendMembership,
  fetchAllBusinesses,
  fetchAllPayments,
  fetchAllUsers,
  fetchAuditLog,
  fetchBusinessesByPlan,
  fetchOverviewStats,
  markPaymentPaid,
  requireSuperadmin,
  setBusinessFeatured,
  setBusinessStandCode,
  setBusinessStatus,
  setFoundingStatus,
  setUserBanned,
  setUserRole,
  transferBusinessOwnership,
  updateSettings,
  writeAudit,
  type AdminBusinessRow,
  type AdminPaymentRow,
  type AdminUserRow,
  type AuditLogRow,
  type BusinessWithPlan,
  type OverviewStats,
} from "./admin.server";

export type {
  AdminBusinessRow,
  AdminPaymentRow,
  AdminUserRow,
  AuditLogRow,
  BusinessWithPlan,
  OverviewStats,
};

// ── Overview ───────────────────────────────────────────────────
export const adminGetOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchOverviewStats();
  });

// ── Audit log ──────────────────────────────────────────────────
export const adminGetAuditLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAuditLog(100);
  });

// ── Users ───────────────────────────────────────────────────────
export const adminGetUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllUsers();
  });

const roleSchema = z.object({
  user_id: z.string().uuid(),
  role: z.string().min(1).max(40),
});

export const adminSetUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => roleSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await setUserRole(data.user_id, data.role);
    await writeAudit(context.userId, "set_user_role", "user", data.user_id, {
      role: data.role,
    });
    return { ok: true };
  });

const banSchema = z.object({
  user_id: z.string().uuid(),
  banned: z.boolean(),
});

export const adminSetUserBanned = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => banSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await setUserBanned(data.user_id, data.banned);
    await writeAudit(
      context.userId,
      data.banned ? "ban_user" : "unban_user",
      "user",
      data.user_id,
    );
    return { ok: true };
  });

// ── Businesses ─────────────────────────────────────────────────
export const adminGetBusinesses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllBusinesses();
  });

const businessStatusSchema = z.object({
  business_id: z.string().uuid(),
  status: z.enum(["pending", "active", "rejected", "paused"]),
});

export const adminSetBusinessStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => businessStatusSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await setBusinessStatus(data.business_id, data.status);
    await writeAudit(
      context.userId,
      `set_business_status:${data.status}`,
      "business",
      data.business_id,
    );
    return { ok: true };
  });

const featuredSchema = z.object({
  business_id: z.string().uuid(),
  is_featured: z.boolean(),
});

export const adminSetBusinessFeatured = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => featuredSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await setBusinessFeatured(data.business_id, data.is_featured);
    await writeAudit(
      context.userId,
      data.is_featured ? "feature_business" : "unfeature_business",
      "business",
      data.business_id,
    );
    return { ok: true };
  });

const standCodeSchema = z.object({
  business_id: z.string().uuid(),
  stand_code: z.string().max(5).nullable().optional(),
});

export const adminSetBusinessStandCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => standCodeSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await setBusinessStandCode(data.business_id, data.stand_code ?? null);
    await writeAudit(
      context.userId,
      "set_stand_code",
      "business",
      data.business_id,
      { stand_code: data.stand_code ?? null },
    );
    return { ok: true };
  });

const deleteBusinessSchema = z.object({
  business_id: z.string().uuid(),
});

export const adminDeleteBusiness = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => deleteBusinessSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { deleteBusiness } = await import("./admin.server");
    await deleteBusiness(data.business_id);
    await writeAudit(
      context.userId,
      "delete_business",
      "business",
      data.business_id,
    );
    return { ok: true };
  });

const extendSchema = z.object({
  business_id: z.string().uuid(),
  days: z.number().int().min(1).max(365),
});

export const adminExtendMembership = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => extendSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await extendMembership(data.business_id, data.days);
    await writeAudit(
      context.userId,
      "extend_membership",
      "business",
      data.business_id,
      { days: data.days },
    );
    return { ok: true };
  });

const transferSchema = z.object({
  business_id: z.string().uuid(),
  new_owner_id: z.string().uuid(),
});

export const adminTransferOwnership = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => transferSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await transferBusinessOwnership(data.business_id, data.new_owner_id);
    await writeAudit(
      context.userId,
      "transfer_ownership",
      "business",
      data.business_id,
      { new_owner_id: data.new_owner_id },
    );
    return { ok: true };
  });

// ── Payments ────────────────────────────────────────────────────
export const adminGetPayments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchAllPayments();
  });

const markPaidSchema = z.object({ payment_id: z.string().uuid() });

export const adminMarkPaymentPaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => markPaidSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await markPaymentPaid(data.payment_id);
    await writeAudit(
      context.userId,
      "mark_payment_paid",
      "payment",
      data.payment_id,
    );
    return { ok: true };
  });

// ── Pricing & settings ──────────────────────────────────────────
const settingsSchema = z.object({
  spark_monthly_rs: z.number().optional(),
  spark_annual_rs: z.number().optional(),
  blaze_monthly_rs: z.number().optional(),
  blaze_annual_rs: z.number().optional(),
  basic_monthly_rs: z.number().optional(),
  basic_annual_rs: z.number().optional(),
  pro_monthly_rs: z.number().optional(),
  pro_annual_rs: z.number().optional(),
  premium_monthly_rs: z.number().optional(),
  premium_annual_rs: z.number().optional(),
  founding_spots: z.number().optional(),
  sale_listing_rs: z.number().optional(),
  launch_rs: z.number().optional(),
  ad_spot_rs: z.number().optional(),
  featured_business_rs: z.number().optional(),
  category_spot_rs: z.number().optional(),
  audit_rs: z.number().optional(),
  site_1page_rs: z.number().optional(),
  site_1page_setup_rs: z.number().optional(),
  site_5page_rs: z.number().optional(),
  site_5page_setup_rs: z.number().optional(),
  plan_features: z.record(z.string(), z.unknown()).optional(),
  announcement: z.string().max(500).optional(),
});

export const adminUpdateSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => settingsSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await updateSettings(
      data as unknown as Parameters<typeof updateSettings>[0],
    );
    await writeAudit(context.userId, "update_settings", "settings", "1", {
      fields: Object.keys(data),
    });
    return { ok: true };
  });

// ── Plans management ───────────────────────────────────────────
export const adminGetBusinessesByPlan = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    return fetchBusinessesByPlan();
  });

const changePlanSchema = z.object({
  business_id: z.string().uuid(),
  plan: z.enum(["free", "spark", "blaze", "basic", "pro", "premium"]),
  billing_cycle: z.enum(["monthly", "yearly"]).nullable().optional(),
});

export const adminChangePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => changePlanSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await changeBusinessPlan(
      data.business_id,
      data.plan,
      data.billing_cycle ?? null,
    );
    await writeAudit(
      context.userId,
      "change_plan",
      "business",
      data.business_id,
      { plan: data.plan, billing_cycle: data.billing_cycle },
    );
    return { ok: true };
  });

const foundingSchema = z.object({
  business_id: z.string().uuid(),
  is_founding: z.boolean(),
});

export const adminSetFounding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => foundingSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await setFoundingStatus(data.business_id, data.is_founding);
    await writeAudit(
      context.userId,
      data.is_founding ? "grant_founding" : "remove_founding",
      "business",
      data.business_id,
    );
    return { ok: true };
  });

const creditsSchema = z.object({
  business_id: z.string().uuid(),
  kind: z.enum(["launch", "audit"]),
  amount: z.number().int().min(1).max(100),
});

export const adminAddCredits = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => creditsSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    await addCredits(data.business_id, data.kind, data.amount);
    await writeAudit(
      context.userId,
      "add_credits",
      "business",
      data.business_id,
      { kind: data.kind, amount: data.amount },
    );
    return { ok: true };
  });
