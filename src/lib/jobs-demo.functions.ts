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

// ── Admin applicants view ───────────────────────────────────────

export interface AdminApplicantRow {
  id: string;
  job_id: string;
  job_title: string;
  business_name: string;
  applicant_name: string | null;
  applicant_email: string | null;
  applicant_phone: string | null;
  whatsapp_number: string | null;
  note: string | null;
  cv_path: string;
  cv_url: string | null;
  status: string;
  created_at: string;
}

export const getAdminApplicants = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireSuperadmin(context.userId);
    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;

    const { data: apps, error } = await db
      .from("job_applications")
      .select(
        "id, job_id, user_id, note, cv_path, whatsapp_number, status, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(500);
    if (error || !apps) return [] as AdminApplicantRow[];

    const rows = apps as {
      id: string;
      job_id: string;
      user_id: string;
      note: string | null;
      cv_path: string;
      whatsapp_number: string | null;
      status: string;
      created_at: string;
    }[];

    const jobIds = [...new Set(rows.map((a) => a.job_id))];
    const jobMap = new Map<string, { title: string; business_id: string }>();
    const bizMap = new Map<string, string>();
    if (jobIds.length > 0) {
      const { data: jobs } = await db
        .from("jobs")
        .select("id, title, business_id")
        .in("id", jobIds);
      const bizIds = [...new Set((jobs ?? []).map((j: any) => j.business_id))];
      if (bizIds.length > 0) {
        const { data: businesses } = await db
          .from("businesses")
          .select("id, name")
          .in("id", bizIds);
        for (const b of businesses ?? []) {
          bizMap.set(b.id, b.name);
        }
      }
      for (const j of jobs ?? []) {
        jobMap.set(j.id, { title: j.title, business_id: j.business_id });
      }
    }

    const userIds = [...new Set(rows.map((a) => a.user_id))];
    const profileMap = new Map<
      string,
      { full_name: string | null; email: string | null; phone: string | null }
    >();
    if (userIds.length > 0) {
      const { data: profiles } = await db
        .from("profiles")
        .select("id, full_name, phone")
        .in("id", userIds);
      for (const p of (profiles ?? []) as {
        id: string;
        full_name: string | null;
        phone: string | null;
      }[]) {
        profileMap.set(p.id, {
          full_name: p.full_name ?? null,
          email: null,
          phone: p.phone ?? null,
        });
      }
      // Emails live on auth.users, not profiles.
      const { data: authUsers } = await db.auth.admin.listUsers({
        perPage: 1000,
      });
      const authMap = new Map<string, string | null>();
      for (const u of (authUsers?.users ?? []) as {
        id: string;
        email?: string | null;
      }[]) {
        authMap.set(u.id, u.email ?? null);
      }
      for (const [uid, prof] of profileMap) {
        prof.email = authMap.get(uid) ?? null;
      }
    }

    const result: AdminApplicantRow[] = [];
    for (const a of rows) {
      let cvUrl: string | null = null;
      if (a.cv_path) {
        const { data: signed } = await db.storage
          .from("cvs")
          .createSignedUrl(a.cv_path, 3600);
        cvUrl = signed?.signedUrl ?? null;
      }
      const job = jobMap.get(a.job_id);
      const prof = profileMap.get(a.user_id);
      result.push({
        id: a.id,
        job_id: a.job_id,
        job_title: job?.title ?? "Job removed",
        business_name: job ? (bizMap.get(job.business_id) ?? "") : "",
        applicant_name: prof?.full_name ?? null,
        applicant_email: prof?.email ?? null,
        applicant_phone: prof?.phone ?? null,
        whatsapp_number: a.whatsapp_number ?? null,
        note: a.note,
        cv_path: a.cv_path,
        cv_url: cvUrl,
        status: a.status,
        created_at: a.created_at,
      });
    }
    return result;
  });
