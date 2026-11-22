/**
 * Phase 5 jobs — write helpers (admin client + manual ownership + plan gating).
 * create/update/delete/duplicate jobs, apply, and update application status.
 * Uses an untyped admin client because jobs/job_applications are not yet in
 * the generated Database type; row shapes are asserted via JobRow/JobApplicationRow.
 */
import { limit } from "./features.server";
import { canUse, slugify, adminClient } from "./jobs.reads";
import { activePaidBusinessIds, JOB_SELECT } from "./jobs.reads";
import type { JobRow, JobApplicationRow } from "./jobs.types";
import { notify } from "./notifications.server";

type AdminDb = Awaited<ReturnType<typeof adminClient>>;

async function verifyOwnership(
  db: AdminDb,
  ownerId: string,
  businessId: string,
): Promise<void> {
  const { data: bus } = await db
    .from("businesses")
    .select("owner_id")
    .eq("id", businessId)
    .maybeSingle();
  if (!bus || bus.owner_id !== ownerId) {
    throw new Error("Unauthorized: you do not own this business.");
  }
}

function featuredUntilFor(
  businessId: string,
  featuredDays: number | null,
): string | null {
  void businessId;
  if (featuredDays === null || featuredDays <= 0) return null;
  return new Date(
    Date.now() + featuredDays * 24 * 60 * 60 * 1000,
  ).toISOString();
}

export async function createJob(
  ownerId: string,
  input: {
    business_id: string;
    title: string;
    description: string;
    job_type: string;
    category_slug: string;
    district_slug: string;
    salary_min_rs?: number | null;
    salary_max_rs?: number | null;
    salary_visible?: boolean;
    contact_email?: string | null;
    contact_whatsapp?: string | null;
  },
): Promise<JobRow> {
  const db = await adminClient();
  await verifyOwnership(db, ownerId, input.business_id);

  const allowed = await canUse(input.business_id, "jobs");
  if (!allowed) {
    throw new Error(
      "Your plan does not include job postings. Upgrade to post jobs.",
    );
  }

  const featuredDays = await limit(input.business_id, "featured_jobs_days");
  const slug = `${slugify(input.title) || "job"}-${Math.random().toString(36).slice(2, 8)}`;

  const { data, error } = await db
    .from("jobs")
    .insert({
      business_id: input.business_id,
      title: input.title.trim(),
      slug,
      description: input.description.trim(),
      job_type: input.job_type,
      category_slug: input.category_slug,
      district_slug: input.district_slug,
      salary_min_rs: input.salary_min_rs ?? null,
      salary_max_rs: input.salary_max_rs ?? null,
      salary_visible: input.salary_visible ?? false,
      contact_email: input.contact_email?.trim() || null,
      contact_whatsapp: input.contact_whatsapp?.trim() || null,
      status: "open",
      featured_until: featuredUntilFor(input.business_id, featuredDays),
    })
    .select(JOB_SELECT)
    .single();

  if (error) throw new Error(`Failed to create job: ${error.message}`);
  return data as unknown as JobRow;
}

export async function updateJob(
  ownerId: string,
  jobId: string,
  patch: {
    title?: string;
    description?: string;
    job_type?: string;
    category_slug?: string;
    district_slug?: string;
    salary_min_rs?: number | null;
    salary_max_rs?: number | null;
    salary_visible?: boolean;
    contact_email?: string | null;
    contact_whatsapp?: string | null;
    status?: string;
  },
): Promise<JobRow> {
  const db = await adminClient();
  const { data: job } = await db
    .from("jobs")
    .select("business_id")
    .eq("id", jobId)
    .maybeSingle();
  if (!job) throw new Error("Job not found.");
  await verifyOwnership(db, ownerId, job.business_id);

  const update: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.title !== undefined) update.title = patch.title.trim();
  if (patch.description !== undefined)
    update.description = patch.description.trim();
  if (patch.job_type !== undefined) update.job_type = patch.job_type;
  if (patch.category_slug !== undefined)
    update.category_slug = patch.category_slug;
  if (patch.district_slug !== undefined)
    update.district_slug = patch.district_slug;
  if (patch.salary_min_rs !== undefined)
    update.salary_min_rs = patch.salary_min_rs;
  if (patch.salary_max_rs !== undefined)
    update.salary_max_rs = patch.salary_max_rs;
  if (patch.salary_visible !== undefined)
    update.salary_visible = patch.salary_visible;
  if (patch.contact_email !== undefined)
    update.contact_email = patch.contact_email?.trim() || null;
  if (patch.contact_whatsapp !== undefined)
    update.contact_whatsapp = patch.contact_whatsapp?.trim() || null;
  if (patch.status !== undefined) update.status = patch.status;

  const { data, error } = await db
    .from("jobs")
    .update(update)
    .eq("id", jobId)
    .select(JOB_SELECT)
    .single();
  if (error) throw new Error(`Failed to update job: ${error.message}`);
  return data as unknown as JobRow;
}

export async function deleteJob(
  ownerId: string,
  jobId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: job } = await db
    .from("jobs")
    .select("business_id")
    .eq("id", jobId)
    .maybeSingle();
  if (!job) throw new Error("Job not found.");
  await verifyOwnership(db, ownerId, job.business_id);
  const { error } = await db.from("jobs").delete().eq("id", jobId);
  if (error) throw new Error(`Failed to delete job: ${error.message}`);
  return { ok: true };
}

export async function duplicateJob(
  ownerId: string,
  jobId: string,
): Promise<JobRow> {
  const db = await adminClient();
  const { data: job } = await db
    .from("jobs")
    .select(JOB_SELECT)
    .eq("id", jobId)
    .maybeSingle();
  if (!job) throw new Error("Job not found.");
  const j = job as unknown as JobRow;
  await verifyOwnership(db, ownerId, j.business_id);

  const allowed = await canUse(j.business_id, "jobs");
  if (!allowed) throw new Error("Your plan does not include job postings.");

  const featuredDays = await limit(j.business_id, "featured_jobs_days");
  const slug = `${slugify(j.title)}-${Math.random().toString(36).slice(2, 8)}`;

  const { data, error } = await db
    .from("jobs")
    .insert({
      business_id: j.business_id,
      title: j.title,
      slug,
      description: j.description,
      job_type: j.job_type,
      category_slug: j.category_slug,
      district_slug: j.district_slug,
      salary_min_rs: j.salary_min_rs,
      salary_max_rs: j.salary_max_rs,
      salary_visible: j.salary_visible,
      status: "open",
      featured_until: featuredUntilFor(j.business_id, featuredDays),
    })
    .select(JOB_SELECT)
    .single();
  if (error) throw new Error(`Failed to duplicate job: ${error.message}`);
  return data as unknown as JobRow;
}

export async function applyToJob(
  userId: string,
  jobId: string,
  note: string | null,
  cvPath: string,
  whatsappNumber?: string | null,
): Promise<JobApplicationRow> {
  const db = await adminClient();
  const { data: job } = await db
    .from("jobs")
    .select("id, status, business_id")
    .eq("id", jobId)
    .maybeSingle();
  if (!job) throw new Error("Job not found.");
  if (job.status !== "open") {
    throw new Error("This job is no longer accepting applications.");
  }
  const paidIds = await activePaidBusinessIds();
  if (!paidIds.has(job.business_id)) {
    throw new Error("This job is no longer accepting applications.");
  }

  const { data, error } = await db
    .from("job_applications")
    .insert({
      job_id: jobId,
      user_id: userId,
      note: note?.trim() || null,
      cv_path: cvPath,
      whatsapp_number: whatsappNumber?.trim() || null,
      status: "new",
    })
    .select(
      "id, job_id, user_id, note, cv_path, whatsapp_number, status, created_at, updated_at",
    )
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already applied for this job.");
    }
    throw new Error(`Failed to apply: ${error.message}`);
  }
  const application = data as unknown as JobApplicationRow;

  // Notify the business owner of the new applicant.
  try {
    const { data: bus } = await db
      .from("businesses")
      .select("owner_id, name")
      .eq("id", job.business_id)
      .maybeSingle();
    const b = bus as { owner_id: string | null; name: string } | null;
    if (b?.owner_id) {
      await notify({
        userId: b.owner_id,
        event: "new-applicant",
        title: `New applicant for your job at ${b.name}`,
        body: "A candidate has applied. Review their CV in your dashboard.",
        link: "/dashboard/jobs",
      });
    }
  } catch {
    /* never block an application on a notification failure */
  }
  return application;
}

export async function updateApplicationStatus(
  ownerId: string,
  applicationId: string,
  status: string,
): Promise<{ ok: boolean; applicant_id?: string }> {
  const db = await adminClient();
  const { data: app } = await db
    .from("job_applications")
    .select("id, job_id, user_id")
    .eq("id", applicationId)
    .maybeSingle();
  if (!app) throw new Error("Application not found.");
  const { data: job } = await db
    .from("jobs")
    .select("business_id")
    .eq("id", app.job_id)
    .maybeSingle();
  if (!job) throw new Error("Job not found.");
  await verifyOwnership(db, ownerId, job.business_id);

  const { error } = await db
    .from("job_applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", applicationId);
  if (error) throw new Error(`Failed to update status: ${error.message}`);
  // Notify the applicant of the status change.
  try {
    await notify({
      userId: app.user_id,
      event: "application-status",
      title: `Your application status changed to ${status}`,
      body: "Check your Job applications dashboard for details.",
      link: "/dashboard/job-applications",
    });
  } catch {
    /* never block on a notification failure */
  }
  return { ok: true, applicant_id: app.user_id };
}
