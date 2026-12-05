/**
 * Unified form submissions server helpers.
 * All form pop-ups (list_business, job_post, etc.) write to form_submissions.
 */
import type { Json } from "@/integrations/supabase/types";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export type FormType =
  | "list_business"
  | "job_post"
  | "job_apply"
  | "sale_post"
  | "sale_enquiry"
  | "launchpad_submit"
  | "business_enquiry"
  | "advertise"
  | "smart_website"
  | "partner_slot"
  | "barter"
  | "add_business"
  | "claim_business"
  | "contact";

export interface FormSubmissionRow {
  id: string;
  form_type: string;
  user_id: string | null;
  business_id: string | null;
  data: Record<string, any>;
  status: string;
  reject_reason: string | null;
  created_at: string;
  handled_by: string | null;
  handled_at: string | null;
}

const HOURLY_LIMIT = 5;

export async function checkRateLimit(
  userId: string | null,
  ip: string | null,
): Promise<boolean> {
  const db = await adminClient();
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  let query = db
    .from("form_submissions")
    .select("id", { count: "exact", head: true })
    .gte("created_at", oneHourAgo);
  if (userId) {
    query = query.eq("user_id", userId);
  } else if (ip) {
    query = query.eq("submitter_ip", ip);
  } else {
    return true; // can't rate-limit without identity; allow
  }
  const { count } = await query;
  return (count ?? 0) < HOURLY_LIMIT;
}

export async function createFormSubmission(opts: {
  formType: FormType;
  userId?: string | null;
  businessId?: string | null;
  data: Record<string, unknown>;
  ip?: string | null;
}): Promise<{ id: string }> {
  const db = await adminClient();
  const { data: row, error } = await db
    .from("form_submissions")
    .insert({
      form_type: opts.formType,
      user_id: opts.userId ?? null,
      business_id: opts.businessId ?? null,
      data: opts.data as unknown as NonNullable<Json>,
      submitter_ip: opts.ip ?? null,
      status: "new",
    })
    .select("id")
    .single();
  if (error || !row) {
    throw new Error(`Failed to create form submission: ${error?.message}`);
  }
  return { id: row.id };
}

export async function fetchPendingSubmissions(): Promise<FormSubmissionRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("form_submissions")
    .select(
      "id, form_type, user_id, business_id, data, status, reject_reason, created_at, handled_by, handled_at",
    )
    .in("status", ["new", "approved", "rejected"])
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as unknown as FormSubmissionRow[];
}

export async function fetchSubmissionsByTypes(
  types: string[],
): Promise<FormSubmissionRow[]> {
  const db = await adminClient();
  let query = db
    .from("form_submissions")
    .select(
      "id, form_type, user_id, business_id, data, status, reject_reason, created_at, handled_by, handled_at",
    )
    .order("created_at", { ascending: false })
    .limit(500);
  if (types.length === 1) {
    query = query.eq("form_type", types[0]);
  } else if (types.length > 1) {
    query = query.in("form_type", types);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as unknown as FormSubmissionRow[];
}

export async function fetchNewSubmissionsCount(): Promise<number> {
  const db = await adminClient();
  const { count, error } = await db
    .from("form_submissions")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  if (error || !count) return 0;
  return count;
}

export async function approveSubmission(
  submissionId: string,
  adminId: string,
): Promise<FormSubmissionRow | null> {
  const db = await adminClient();
  const { data, error } = await db
    .from("form_submissions")
    .update({
      status: "approved",
      handled_by: adminId,
      handled_at: new Date().toISOString(),
    })
    .eq("id", submissionId)
    .select(
      "id, form_type, user_id, business_id, data, status, reject_reason, created_at, handled_by, handled_at",
    )
    .single();
  if (error || !data) return null;
  return data as unknown as FormSubmissionRow;
}

export async function rejectSubmission(
  submissionId: string,
  adminId: string,
  reason: string,
): Promise<FormSubmissionRow | null> {
  const db = await adminClient();
  const { data, error } = await db
    .from("form_submissions")
    .update({
      status: "rejected",
      reject_reason: reason,
      handled_by: adminId,
      handled_at: new Date().toISOString(),
    })
    .eq("id", submissionId)
    .select(
      "id, form_type, user_id, business_id, data, status, reject_reason, created_at, handled_by, handled_at",
    )
    .single();
  if (error || !data) return null;
  return data as unknown as FormSubmissionRow;
}
