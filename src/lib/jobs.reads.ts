/**
 * Phase 5 jobs — read helpers (publishable + admin clients).
 * Public listing reads, single-job read, business "we're hiring", filter
 * options, owner jobs list, and the active-paid-business filter that hides
 * jobs when a membership lapses (jobs hidden, not deleted).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { canUse } from "./features.server";
import { slugify } from "./jobs.shared";
import type {
  JobRow,
  JobWithBusiness,
  JobApplicationRow,
  MyApplication,
  ApplicantRow,
  JobFilters,
  JobFilterOptions,
  OwnerJob,
} from "./jobs.types";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Untyped so .insert()/.update() on jobs/job_applications (not yet in the
// generated Database type) accept object literals instead of `never`.
async function adminClient(): Promise<SupabaseClient<any>> {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient<any>;
}

export const JOB_SELECT =
  "id, business_id, title, slug, description, job_type, category_slug, district_slug, salary_min_rs, salary_max_rs, salary_visible, status, featured_until, contact_email, contact_whatsapp, created_at, updated_at";

/** Business IDs with an active, non-expired paid membership.
 *  Uses the admin (service_role) client because the memberships table's
 *  anon RLS policy only exposes founding memberships — a publishable/anon
 *  read returns empty for normal Blaze/Spark members, which would silently
 *  hide all their jobs from the public listing. */
export async function activePaidBusinessIds(): Promise<Set<string>> {
  const db = await adminClient();
  const { data } = await db
    .from("memberships")
    .select("business_id, plan, expires_at, status")
    .eq("status", "active")
    .in("plan", ["spark", "blaze", "basic", "pro", "premium"]);
  const now = Date.now();
  const ids = new Set<string>();
  for (const m of (data ?? []) as {
    business_id: string;
    expires_at: string | null;
  }[]) {
    if (!m.expires_at || new Date(m.expires_at).getTime() > now) {
      ids.add(m.business_id);
    }
  }
  return ids;
}

export function computeFeatured(featured_until: string | null): boolean {
  if (!featured_until) return false;
  return new Date(featured_until).getTime() > Date.now();
}

async function attachBusinessInfo(jobs: JobRow[]): Promise<JobWithBusiness[]> {
  if (jobs.length === 0) return [];
  const supabase = makePublishableClient();
  const ids = [...new Set(jobs.map((j) => j.business_id))];
  const { data: businesses } = await supabase
    .from("businesses")
    .select("id, name, slug, logo")
    .in("id", ids);
  const map = new Map(
    (businesses ?? []).map(
      (b: { id: string; name: string; slug: string; logo: string | null }) => [
        b.id,
        b,
      ],
    ),
  );
  return jobs.map((j) => ({
    ...j,
    business_name: map.get(j.business_id)?.name ?? "",
    business_slug: map.get(j.business_id)?.slug ?? "",
    business_logo: map.get(j.business_id)?.logo ?? null,
    is_featured: computeFeatured(j.featured_until),
  }));
}

/** Public job listing: only open jobs from businesses with active paid memberships. */
export async function fetchPublicJobs(
  filters: JobFilters,
): Promise<JobWithBusiness[]> {
  const supabase = makePublishableClient();
  let query = supabase
    .from("jobs")
    .select(JOB_SELECT)
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(200);

  if (filters.keyword) {
    const kw = filters.keyword.replace(/[,()]/g, "").trim();
    if (kw) {
      query = query.or(`title.ilike.%${kw}%,description.ilike.%${kw}%`);
    }
  }
  if (filters.district_slug)
    query = query.eq("district_slug", filters.district_slug);
  if (filters.category_slug)
    query = query.eq("category_slug", filters.category_slug);
  if (filters.job_type) query = query.eq("job_type", filters.job_type);
  if (filters.salary_min != null)
    query = query.gte("salary_max_rs", filters.salary_min);
  if (filters.salary_max != null)
    query = query.lte("salary_min_rs", filters.salary_max);

  const { data, error } = await query;
  if (error || !data) return [];

  const jobs = data as unknown as JobRow[];
  const paidIds = await activePaidBusinessIds();
  const visible = jobs.filter((j) => paidIds.has(j.business_id));
  const withBiz = await attachBusinessInfo(visible);

  withBiz.sort((a, b) => {
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
  return withBiz;
}

/** Single job by slug (public). null if membership has lapsed. */
export async function fetchJobBySlug(
  slug: string,
): Promise<JobWithBusiness | null> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("jobs")
    .select(JOB_SELECT)
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  const job = data as unknown as JobRow;
  const paidIds = await activePaidBusinessIds();
  if (!paidIds.has(job.business_id)) return null;
  const [withBiz] = await attachBusinessInfo([job]);
  return withBiz ?? null;
}

/** Open jobs for a business profile's "We're hiring" block. */
export async function fetchJobsForBusiness(
  businessId: string,
): Promise<JobRow[]> {
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("jobs")
    .select(JOB_SELECT)
    .eq("business_id", businessId)
    .eq("status", "open")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as unknown as JobRow[];
}

/** Filter options for the listing page. */
export async function fetchFilterOptions(): Promise<JobFilterOptions> {
  const supabase = makePublishableClient();
  const [catRes, distRes] = await Promise.all([
    supabase.from("categories").select("slug, name").order("sort_order"),
    supabase.from("districts").select("slug, name").order("sort_order"),
  ]);
  return {
    categories: (catRes.data ?? []) as { slug: string; name: string }[],
    districts: (distRes.data ?? []) as { slug: string; name: string }[],
  };
}

// ── Owner reads (admin client) ──────────────────────────────────

export async function fetchOwnerJobs(ownerId: string): Promise<OwnerJob[]> {
  const db = await adminClient();
  const { data: businesses } = await db
    .from("businesses")
    .select("id, name, slug")
    .eq("owner_id", ownerId);
  if (!businesses || businesses.length === 0) return [];
  const ids = businesses.map((b: { id: string }) => b.id);
  const nameMap = new Map(
    businesses.map((b: { id: string; name: string; slug: string }) => [
      b.id,
      b,
    ]),
  );
  const { data } = await db
    .from("jobs")
    .select(JOB_SELECT)
    .in("business_id", ids)
    .order("created_at", { ascending: false });
  return ((data ?? []) as unknown as JobRow[]).map((j) => ({
    ...j,
    business_name: nameMap.get(j.business_id)?.name ?? "",
    business_slug: nameMap.get(j.business_id)?.slug ?? "",
  }));
}

export async function fetchApplicantCounts(
  ownerId: string,
): Promise<Record<string, number>> {
  const db = await adminClient();
  const { data: businesses } = await db
    .from("businesses")
    .select("id")
    .eq("owner_id", ownerId);
  if (!businesses || businesses.length === 0) return {};
  const ids = businesses.map((b: { id: string }) => b.id);
  const { data: jobs } = await db
    .from("jobs")
    .select("id")
    .in("business_id", ids);
  const jobIds = (jobs ?? []).map((j: { id: string }) => j.id);
  if (jobIds.length === 0) return {};
  const { data: apps } = await db
    .from("job_applications")
    .select("job_id")
    .in("job_id", jobIds);
  const counts: Record<string, number> = {};
  for (const a of (apps ?? []) as { job_id: string }[]) {
    counts[a.job_id] = (counts[a.job_id] ?? 0) + 1;
  }
  return counts;
}

export async function fetchMyApplications(
  userId: string,
): Promise<MyApplication[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("job_applications")
    .select(
      "id, job_id, user_id, note, cv_path, status, created_at, updated_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];

  const apps = data as unknown as JobApplicationRow[];
  if (apps.length === 0) return [];

  const jobIds = [...new Set(apps.map((a) => a.job_id))];
  const { data: jobs } = await db
    .from("jobs")
    .select("id, title, slug, business_id")
    .in("id", jobIds);
  const jobMap = new Map(
    (jobs ?? []).map(
      (j: { id: string; title: string; slug: string; business_id: string }) => [
        j.id,
        j,
      ],
    ),
  );

  const bizIds = [
    ...new Set((jobs ?? []).map((j: { business_id: string }) => j.business_id)),
  ];
  const { data: businesses } = await db
    .from("businesses")
    .select("id, name, slug")
    .in("id", bizIds);
  const bizMap = new Map(
    (businesses ?? []).map((b: { id: string; name: string; slug: string }) => [
      b.id,
      b,
    ]),
  );

  return apps.map((a) => {
    const job = jobMap.get(a.job_id);
    const biz = job ? bizMap.get(job.business_id) : undefined;
    return {
      ...a,
      job_title: job?.title ?? "",
      job_slug: job?.slug ?? "",
      business_name: biz?.name ?? "",
      business_slug: biz?.slug ?? "",
    };
  });
}

export async function fetchApplicantsForJob(
  ownerId: string,
  jobId: string,
): Promise<ApplicantRow[]> {
  const db = await adminClient();
  const { data: jobRow } = await db
    .from("jobs")
    .select("business_id, title")
    .eq("id", jobId)
    .maybeSingle();
  const job = jobRow as { business_id: string; title: string } | null;
  if (!job) throw new Error("Job not found.");
  const { data: busRow } = await db
    .from("businesses")
    .select("owner_id")
    .eq("id", job.business_id)
    .maybeSingle();
  const bus = busRow as { owner_id: string } | null;
  if (!bus || bus.owner_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this business.");
  }

  const { data: apps, error } = await db
    .from("job_applications")
    .select(
      "id, job_id, user_id, note, cv_path, whatsapp_number, status, created_at, updated_at",
    )
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });
  if (error || !apps) return [];

  const rows = apps as unknown as JobApplicationRow[];
  if (rows.length === 0) return [];

  const userIds = [...new Set(rows.map((a) => a.user_id))];
  const { data: profiles } = await db
    .from("profiles")
    .select("id, full_name, email, phone")
    .in("id", userIds);
  const profileMap = new Map(
    (profiles ?? []).map(
      (p: {
        id: string;
        full_name: string | null;
        email?: string | null;
        phone?: string | null;
      }) => [p.id, p],
    ),
  );

  const result: ApplicantRow[] = [];
  for (const a of rows) {
    let cvUrl: string | null = null;
    if (a.cv_path) {
      const { data: signed } = await db.storage
        .from("cvs")
        .createSignedUrl(a.cv_path, 3600);
      cvUrl = signed?.signedUrl ?? null;
    }
    const prof = profileMap.get(a.user_id);
    result.push({
      ...a,
      applicant_name: prof?.full_name ?? null,
      applicant_email: prof?.email ?? null,
      applicant_phone: prof?.phone ?? null,
      whatsapp_number: a.whatsapp_number ?? null,
      cv_url: cvUrl,
      job_title: (job as { title: string }).title,
    });
  }
  return result;
}

// Re-exported for write helpers.
export { canUse, slugify, adminClient };
