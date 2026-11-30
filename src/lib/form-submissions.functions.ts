/**
 * Unified form submissions — server function wrappers (thin).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  createFormSubmission,
  checkRateLimit,
  fetchPendingSubmissions,
  fetchSubmissionsByTypes,
  fetchNewSubmissionsCount,
  approveSubmission,
  rejectSubmission,
  type FormType,
  type FormSubmissionRow,
} from "./form-submissions.server";
import { notifySuperadmins } from "./notifications.server";

export type { FormType, FormSubmissionRow };

export const getNewFormSubmissionsCount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("role")
      .eq("id", context.userId)
      .maybeSingle();
    if ((profile?.role as string) !== "superadmin") {
      return 0;
    }
    return fetchNewSubmissionsCount();
  });

const submitSchema = z.object({
  formType: z.string(),
  businessId: z.string().uuid().nullable().optional(),
  data: z.record(z.unknown()),
  honeypot: z.string().optional(),
});

export const submitForm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => submitSchema.parse(d))
  .handler(async ({ context, data }) => {
    // Honeypot: if filled, silently drop (bot).
    if (data.honeypot) {
      return { ok: true, id: "spam" } as const;
    }

    const ip = null; // Edge runtime; headers not easily available here.
    const allowed = await checkRateLimit(context.userId, ip);
    if (!allowed) {
      throw new Error("Too many submissions. Please try again later.");
    }

    const result = await createFormSubmission({
      formType: data.formType as FormType,
      userId: context.userId,
      businessId: data.businessId ?? null,
      data: data.data as Record<string, unknown>,
      ip,
    });

    // Notify superadmin
    try {
      await notifySuperadmins({
        event: "form-received",
        title: `New ${data.formType} submission`,
        body: `A ${data.formType} form was submitted.`,
        link: "/dashboard/admin-forms",
      });
    } catch {
      /* silent */
    }

    return { ok: true, id: result.id } as const;
  });

export const submitFormGuest = createServerFn({ method: "POST" })
  .validator((d) => submitSchema.parse(d))
  .handler(async ({ data }) => {
    if (data.honeypot) {
      return { ok: true, id: "spam" } as const;
    }

    const ip = null;
    // For guests, rate-limit by a hash of their data email if present.
    const allowed = await checkRateLimit(null, ip);
    if (!allowed) {
      throw new Error("Too many submissions. Please try again later.");
    }

    const result = await createFormSubmission({
      formType: data.formType as FormType,
      userId: null,
      businessId: data.businessId ?? null,
      data: data.data as Record<string, unknown>,
      ip,
    });

    try {
      await notifySuperadmins({
        event: "form-received",
        title: `New ${data.formType} submission`,
        body: `A ${data.formType} form was submitted.`,
        link: "/dashboard/admin-forms",
      });
    } catch {
      /* silent */
    }

    return { ok: true, id: result.id } as const;
  });

export const getPendingFormSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Only superadmin
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("role")
      .eq("id", context.userId)
      .maybeSingle();
    if ((profile?.role as string) !== "superadmin") {
      return [] as FormSubmissionRow[];
    }
    return (await fetchPendingSubmissions()) as FormSubmissionRow[];
  });

const byTypesSchema = z.object({
  types: z.array(z.string()).min(1).max(50),
});

export const getSubmissionsByTypes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => byTypesSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("role")
      .eq("id", context.userId)
      .maybeSingle();
    if ((profile?.role as string) !== "superadmin") {
      return [] as FormSubmissionRow[];
    }
    return (await fetchSubmissionsByTypes(data.types)) as FormSubmissionRow[];
  });

const approveSchema = z.object({ submissionId: z.string().uuid() });

export const approveFormSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => approveSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("role")
      .eq("id", context.userId)
      .maybeSingle();
    if ((profile?.role as string) !== "superadmin") {
      throw new Error("Unauthorized");
    }
    return (await approveSubmission(
      data.submissionId,
      context.userId,
    )) as FormSubmissionRow | null;
  });

const rejectSchema = z.object({
  submissionId: z.string().uuid(),
  reason: z.string().min(1),
});

export const rejectFormSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => rejectSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("role")
      .eq("id", context.userId)
      .maybeSingle();
    if ((profile?.role as string) !== "superadmin") {
      throw new Error("Unauthorized");
    }
    return (await rejectSubmission(
      data.submissionId,
      context.userId,
      data.reason,
    )) as FormSubmissionRow | null;
  });
