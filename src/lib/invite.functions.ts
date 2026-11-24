/**
 * Phase 15b: invite-to-claim server functions — thin RPC wrappers.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  inviteBusinessToClaim,
  getBusinessByInviteToken,
  resendInvite,
} from "./invite.server";

const inviteSchema = z.object({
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
  owner_name: z.string().min(1),
  owner_email: z.string().email(),
  owner_phone: z.string().optional(),
});

export const inviteBusinessFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => inviteSchema.parse(d))
  .handler(async ({ data, context }) =>
    inviteBusinessToClaim(context.userId, data),
  );

const tokenSchema = z.object({ token: z.string().min(1) });

export const getBusinessByInviteTokenFn = createServerFn({ method: "GET" })
  .validator((d) => tokenSchema.parse(d))
  .handler(async ({ data }) => getBusinessByInviteToken(data.token));

const resendSchema = z.object({ business_id: z.string().uuid() });

export const resendInviteFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => resendSchema.parse(d))
  .handler(async ({ data, context }) =>
    resendInvite(context.userId, data.business_id),
  );
