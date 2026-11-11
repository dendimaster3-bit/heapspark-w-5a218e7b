/**
 * Saved-businesses (bookmark) server functions.
 * Authenticated only — users read/save/remove their own bookmarks.
 * Thin wrappers around the browser client (RLS enforces ownership).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const businessIdSchema = z.object({
  businessId: z.string().uuid(),
});

/** List the signed-in user's saved business IDs. */
export const getMySavedBusinessIds = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("saved_businesses")
      .select("business_id")
      .eq("user_id", context.userId);
    if (error) {
      console.error("[saved] getMySavedBusinessIds", error.message);
      return [] as string[];
    }
    return (data ?? []).map((r) => r.business_id as string);
  });

/** Save a business (bookmark). */
export const saveBusiness = createServerFn({ method: "POST" })
  .validator((d) => businessIdSchema.parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("saved_businesses")
      .insert({ user_id: context.userId, business_id: data.businessId });
    if (error) {
      // 23505 = unique_violation (already saved) — treat as success.
      if (error.code !== "23505") {
        console.error("[saved] saveBusiness", error.message);
        return { ok: false };
      }
    }
    return { ok: true };
  });

/** Remove a saved business (unbookmark). */
export const removeSavedBusiness = createServerFn({ method: "POST" })
  .validator((d) => businessIdSchema.parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("saved_businesses")
      .delete()
      .eq("user_id", context.userId)
      .eq("business_id", data.businessId);
    if (error) {
      console.error("[saved] removeSavedBusiness", error.message);
      return { ok: false };
    }
    return { ok: true };
  });
