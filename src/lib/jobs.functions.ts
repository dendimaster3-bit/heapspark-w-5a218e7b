/**
 * Phase 5 jobs server functions (thin wrappers).
 * Public reads for listings/detail; authed writes for create/edit/delete/
 * duplicate/apply; authed reads for owner jobs, applicants, my applications.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { jobTypeLabel, formatSalary } from "./jobs.shared";
import {
  fetchPublicJobs,
  fetchJobBySlug,
  fetchJobsForBusiness,
  fetchFilterOptions,
  fetchOwnerJobs,
  fetchApplicantCounts,
  fetchApplicantsForJob,
  fetchMyApplications,
} from "./jobs.reads";
import {
  createJob,
  updateJob,
  deleteJob,
  duplicateJob,
  applyToJob,
  updateApplicationStatus,
} from "./jobs.writes";
import type {
  JobRow,
  JobWithBusiness,
  JobApplicationRow,
  MyApplication,
  ApplicantRow,
  JobFilterOptions,
  OwnerJob,
} from "./jobs.types";

export type {
  JobRow,
  JobWithBusiness,
  JobApplicationRow,
  MyApplication,
  ApplicantRow,
  JobFilterOptions,
  OwnerJob,
};
export { jobTypeLabel, formatSalary };

// ── Public reads ────────────────────────────────────────────────

const filtersSchema = z.object({
  keyword: z.string().max(200).optional(),
  district_slug: z.string().max(100).optional(),
  category_slug: z.string().max(100).optional(),
  job_type: z.string().max(50).optional(),
  salary_min: z.number().int().min(0).optional(),
  salary_max: z.number().int().min(0).optional(),
});

export const getPublicJobs = createServerFn({ method: "GET" })
  .validator((d) => filtersSchema.parse(d))
  .handler(async ({ data }) => fetchPublicJobs(data));

const slugSchema = z.object({ slug: z.string().min(1).max(200) });

export const getJobBySlug = createServerFn({ method: "GET" })
  .validator((d) => slugSchema.parse(d))
  .handler(async ({ data }) => fetchJobBySlug(data.slug));

const businessIdSchema = z.object({ business_id: z.string().uuid() });

export const getBusinessJobs = createServerFn({ method: "GET" })
  .validator((d) => businessIdSchema.parse(d))
  .handler(async ({ data }) => fetchJobsForBusiness(data.business_id));

export const getJobFilterOptions = createServerFn({ method: "GET" }).handler(
  async () => fetchFilterOptions(),
);

// ── Owner reads (authed) ────────────────────────────────────────

export const getOwnerJobs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchOwnerJobs(context.userId));

export const getApplicantCounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchApplicantCounts(context.userId));

const applicantsSchema = z.object({ job_id: z.string().uuid() });

export const getApplicants = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d) => applicantsSchema.parse(d))
  .handler(async ({ context, data }) =>
    fetchApplicantsForJob(context.userId, data.job_id),
  );

// ── Owner writes (authed) ───────────────────────────────────────

const createJobSchema = z.object({
  business_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(10000),
  job_type: z
    .enum(["full_time", "part_time", "contract", "temporary", "internship"])
    .default("full_time"),
  category_slug: z.string().min(1).max(100),
  district_slug: z.string().min(1).max(100),
  salary_min_rs: z.number().int().min(0).nullable().optional(),
  salary_max_rs: z.number().int().min(0).nullable().optional(),
  salary_visible: z.boolean().optional(),
  contact_email: z.string().max(255).nullable().optional(),
  contact_whatsapp: z.string().max(30).nullable().optional(),
});

export const createJobFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => createJobSchema.parse(d))
  .handler(async ({ context, data }) => createJob(context.userId, data));

const updateJobSchema = z.object({
  job_id: z.string().uuid(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(10000).optional(),
  job_type: z
    .enum(["full_time", "part_time", "contract", "temporary", "internship"])
    .optional(),
  category_slug: z.string().min(1).max(100).optional(),
  district_slug: z.string().min(1).max(100).optional(),
  salary_min_rs: z.number().int().min(0).nullable().optional(),
  salary_max_rs: z.number().int().min(0).nullable().optional(),
  salary_visible: z.boolean().optional(),
  contact_email: z.string().max(255).nullable().optional(),
  contact_whatsapp: z.string().max(30).nullable().optional(),
  status: z.enum(["open", "closed"]).optional(),
});

export const updateJobFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => updateJobSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { job_id, ...patch } = data;
    return updateJob(context.userId, job_id, patch);
  });

const deleteJobSchema = z.object({ job_id: z.string().uuid() });

export const deleteJobFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => deleteJobSchema.parse(d))
  .handler(async ({ context, data }) => deleteJob(context.userId, data.job_id));

const duplicateJobSchema = z.object({ job_id: z.string().uuid() });

export const duplicateJobFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => duplicateJobSchema.parse(d))
  .handler(async ({ context, data }) =>
    duplicateJob(context.userId, data.job_id),
  );

// ── Applications (authed) ───────────────────────────────────────

const applySchema = z.object({
  job_id: z.string().uuid(),
  note: z.string().max(2000).optional(),
  cv_path: z.string().min(1).max(500),
  whatsapp_number: z.string().max(30).optional(),
});

export const applyToJobFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => applySchema.parse(d))
  .handler(async ({ context, data }) =>
    applyToJob(
      context.userId,
      data.job_id,
      data.note ?? null,
      data.cv_path,
      data.whatsapp_number ?? null,
    ),
  );

export const getMyApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => fetchMyApplications(context.userId));

const updateStatusSchema = z.object({
  application_id: z.string().uuid(),
  status: z.enum(["new", "shortlisted", "rejected", "hired"]),
});

export const updateApplicationStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => updateStatusSchema.parse(d))
  .handler(async ({ context, data }) =>
    updateApplicationStatus(context.userId, data.application_id, data.status),
  );
