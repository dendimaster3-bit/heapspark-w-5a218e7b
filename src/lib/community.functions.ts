/**
 * Phase 15 community server functions — thin RPC wrappers.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  checkDuplicates,
  submitCommunityBusiness,
  submitClaim,
  submitRemoval,
  approveCommunitySubmission,
  rejectCommunitySubmission,
  approveClaim,
  rejectClaim,
  markClaimCalled,
  approveRemoval,
  rejectRemoval,
  getContributorBusinesses,
  getTopContributors,
  getAdminCommunitySubmissions,
  getAdminClaims,
  getAdminRemovals,
} from "./community.server";

const checkSchema = z.object({
  name: z.string().min(1).max(200),
  phone: z.string().optional(),
  district_slug: z.string().optional(),
});

export const checkBusinessDuplicates = createServerFn({ method: "GET" })
  .validator((d) => checkSchema.parse(d))
  .handler(async ({ data }) =>
    checkDuplicates(data.name, data.phone, data.district_slug),
  );

const submitSchema = z.object({
  name: z.string().min(1).max(200),
  category_slug: z.string().min(1),
  subcategory: z.string().optional(),
  district_slug: z.string().min(1),
  locality_slug: z.string().min(1),
  address: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  website: z.string().optional(),
  photo_url: z.string().optional(),
});

export const submitCommunityBusinessFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => submitSchema.parse(d))
  .handler(async ({ data, context }) =>
    submitCommunityBusiness(context.userId, data),
  );

const claimSchema = z.object({
  business_id: z.string().uuid(),
  brn: z.string().min(1),
  doc_url: z.string().min(1),
  phone_to_call: z.string().min(1),
});

export const submitClaimFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => claimSchema.parse(d))
  .handler(async ({ data, context }) => submitClaim(context.userId, data));

const removalSchema = z.object({
  business_id: z.string().uuid(),
  name: z.string().min(1),
  phone_or_email: z.string().min(1),
  reason: z.string().min(1),
});

export const submitRemovalFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => removalSchema.parse(d))
  .handler(async ({ data, context }) => submitRemoval(context.userId, data));

// ── Admin actions ──

const idSchema = z.object({ id: z.string().uuid() });
const rejectSubSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(1),
});
const calledSchema = z.object({
  id: z.string().uuid(),
  notes: z.string().optional(),
});

export const approveCommunitySubmissionFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => idSchema.parse(d))
  .handler(async ({ data, context }) =>
    approveCommunitySubmission(context.userId, data.id),
  );

export const rejectCommunitySubmissionFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => rejectSubSchema.parse(d))
  .handler(async ({ data, context }) =>
    rejectCommunitySubmission(context.userId, data.id, data.reason),
  );

export const approveClaimFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => idSchema.parse(d))
  .handler(async ({ data, context }) => approveClaim(context.userId, data.id));

export const rejectClaimFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => rejectSubSchema.parse(d))
  .handler(async ({ data, context }) =>
    rejectClaim(context.userId, data.id, data.reason),
  );

export const markClaimCalledFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => calledSchema.parse(d))
  .handler(async ({ data, context }) =>
    markClaimCalled(context.userId, data.id, data.notes ?? ""),
  );

export const approveRemovalFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => idSchema.parse(d))
  .handler(async ({ data, context }) =>
    approveRemoval(context.userId, data.id),
  );

export const rejectRemovalFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => idSchema.parse(d))
  .handler(async ({ data, context }) => rejectRemoval(context.userId, data.id));

// ── Reads ──

export const getContributorBusinessesFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => getContributorBusinesses(context.userId));

export const getTopContributorsFn = createServerFn({ method: "GET" }).handler(
  async () => getTopContributors(),
);

export const getAdminCommunitySubmissionsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => getAdminCommunitySubmissions());

export const getAdminClaimsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => getAdminClaims());

export const getAdminRemovalsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => getAdminRemovals());
