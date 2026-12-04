/**
 * Lightweight live listing counts for sidebar badges.
 * Public reads (publishable client) — no auth needed.
 */
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

export interface NavCounts {
  jobs: number;
  forSale: number;
  launchpad: number;
}

function makePublishableClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const getNavCounts = createServerFn({ method: "GET" }).handler(
  async (): Promise<NavCounts> => {
    const supabase = makePublishableClient();

    const [jobsRes, salesRes, launchesRes] = await Promise.all([
      supabase
        .from("business_jobs")
        .select("id", { count: "exact", head: true })
        .eq("status", "live"),
      supabase
        .from("business_sales")
        .select("id", { count: "exact", head: true })
        .eq("status", "live"),
      supabase
        .from("launches")
        .select("id", { count: "exact", head: true })
        .in("status", ["live", "scheduled"]),
    ]);

    return {
      jobs: jobsRes.count ?? 0,
      forSale: salesRes.count ?? 0,
      launchpad: launchesRes.count ?? 0,
    };
  },
);
