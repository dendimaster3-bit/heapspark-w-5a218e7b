import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: "customer" | "business" | "superadmin";
  active_mode: "customer" | "business" | "admin";
  created_at: string;
};

/**
 * Ensure a profile row exists for the signed-in user. Called from the
 * SIGNED_IN auth event. Idempotent — safe to call on every sign-in.
 * Inserts only the id (defaults fill the rest); never touches role,
 * except: the platform owner (seb@heapspark.com) is promoted to
 * superadmin via the admin client (bypasses RLS). No client can set
 * role — the column is excluded from the user grant.
 */
export const ensureProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: existing } = await context.supabase
      .from("profiles")
      .select("id, role")
      .eq("id", context.userId)
      .maybeSingle();

    if (!existing) {
      const { error } = await context.supabase
        .from("profiles")
        .insert({ id: context.userId });
      if (error) throw new Error(`Failed to create profile: ${error.message}`);
    }

    // Promote the platform owner to superadmin on every sign-in (idempotent).
    const ownerEmail = (
      context.claims?.email as string | undefined
    )?.toLowerCase();
    if (ownerEmail === "seb@heapspark.com" && existing?.role !== "superadmin") {
      const { supabaseAdmin } =
        await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ role: "superadmin" })
        .eq("id", context.userId);
      if (error) throw new Error(`Failed to set admin role: ${error.message}`);
    }

    return { created: !existing } as const;
  });

/**
 * Fetch the caller's own profile (RLS-scoped to them).
 */
export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("profiles")
      .select(
        "id, email, full_name, avatar_url, phone, role, active_mode, created_at",
      )
      .eq("id", context.userId)
      .maybeSingle();
    return (data as Profile | null) ?? null;
  });

const modeSchema = z.object({
  active_mode: z.enum(["customer", "business", "admin"]),
});

/**
 * Save the active UI mode (customer|business|admin). Server rejects an
 * 'admin' mode for non-superadmins so the toggle can't be forced client-side.
 */
export const setActiveMode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) => modeSchema.parse(data))
  .handler(async ({ context, data }) => {
    if (data.active_mode === "admin") {
      const { data: profile } = await context.supabase
        .from("profiles")
        .select("role")
        .eq("id", context.userId)
        .maybeSingle();
      if (profile?.role !== "superadmin") {
        throw new Error("Unauthorized: admin mode requires superadmin role");
      }
    }
    const { error } = await context.supabase
      .from("profiles")
      .update({ active_mode: data.active_mode })
      .eq("id", context.userId);
    if (error) throw new Error(`Failed to update mode: ${error.message}`);
    return { active_mode: data.active_mode };
  });
