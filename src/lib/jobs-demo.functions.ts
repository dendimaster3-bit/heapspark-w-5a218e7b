/**
 * Admin jobs server functions (thin wrappers).
 * Lists all jobs across the platform for superadmin moderation,
 * with search/filter and status changes.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireSuperadmin, writeAudit } from "./admin.server";

export interface AdminJobRow {
  id: string;
  business_id: string;
  title: string;
  slug: string;
  description: string;
  job_type: string;
  category_slug: string;
  district_slug: string;
  salary_min_rs: number | null;
  salary_max_rs: number | null;
  salary_visible: boolean;
  status: string;
  featured_until: string | null;
  created_at: string;
  business_name: string;
  business_slug: string;
  applicant_count: number;
}

async function fetchAllJobsForAdmin(): Promise<AdminJobRow[]> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;

  const { data: jobs, error } = await db
    .from("jobs")
    .select(
      "id, business_id, title, slug, description, job_type, category_slug, district_slug, salary_min_rs, salary_max_rs, salary_visible, status, featured_until, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(500);

  if (error || !jobs) return [];

  const businessIds = [...new Set(jobs.map((j: any) => j.business_id))];
  let bizMap = new Map<string, { name: string; slug: string }>();
  if (businessIds.length > 0) {
    const { data: businesses } = await db
      .from("businesses")
      .select("id, name, slug")
      .in("id", businessIds);
    bizMap = new Map(
      (businesses ?? []).map((b: any) => [
        b.id,
        { name: b.name, slug: b.slug },
      ]),
    );
  }

  const jobIds = jobs.map((j: any) => j.id);
  let appCounts: Record<string, number> = {};
  if (jobIds.length > 0) {
    const { data: apps } = await db
      .from("job_applications")
      .select("job_id")
      .in("job_id", jobIds);
    for (const a of apps ?? []) {
      appCounts[a.job_id] = (appCounts[a.job_id] ?? 0) + 1;
    }
  }

  return jobs.map((j: any) => {
    const biz = bizMap.get(j.business_id);
    return {
      ...j,
      business_name: biz?.name ?? "Unknown",
      business_slug: biz?.slug ?? "",
      applicant_count: appCounts[j.id] ?? 0,
    } as AdminJobRow;
  });
}

const adminJobsFiltersSchema = z.object({
  search: z.string().max(200).optional(),
  status: z.enum(["open", "closed", "all"]).optional(),
  district_slug: z.string().max(100).optional(),
});

export const getAdminJobs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => adminJobsFiltersSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    let jobs = await fetchAllJobsForAdmin();
    if (data.search) {
      const q = data.search.toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.business_name.toLowerCase().includes(q),
      );
    }
    if (data.status && data.status !== "all") {
      jobs = jobs.filter((j) => j.status === data.status);
    }
    if (data.district_slug) {
      jobs = jobs.filter((j) => j.district_slug === data.district_slug);
    }
    return jobs;
  });

const adminToggleJobSchema = z.object({
  job_id: z.string().uuid(),
  status: z.enum(["open", "closed"]),
});

export const adminToggleJobStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => adminToggleJobSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { error } = await db
      .from("jobs")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.job_id);
    if (error) throw new Error(`Failed: ${error.message}`);
    await writeAudit(
      context.userId,
      `admin_${data.status}_job`,
      "job",
      data.job_id,
    );
    return { ok: true };
  });

const adminDeleteJobSchema = z.object({ job_id: z.string().uuid() });

export const adminDeleteJob = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => adminDeleteJobSchema.parse(d))
  .handler(async ({ context, data }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { error } = await db.from("jobs").delete().eq("id", data.job_id);
    if (error) throw new Error(`Failed: ${error.message}`);
    await writeAudit(context.userId, "admin_delete_job", "job", data.job_id);
    return { ok: true };
  });
