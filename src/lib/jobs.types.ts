/**
 * Phase 5 jobs — DTO types (client-safe).
 */
export interface JobRow {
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
  contact_email: string | null;
  contact_whatsapp: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobWithBusiness extends JobRow {
  business_name: string;
  business_slug: string;
  business_logo: string | null;
  is_featured: boolean;
}

export interface JobApplicationRow {
  id: string;
  job_id: string;
  user_id: string;
  note: string | null;
  cv_path: string;
  whatsapp_number?: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface MyApplication extends JobApplicationRow {
  job_title: string;
  job_slug: string;
  business_name: string;
  business_slug: string;
}

export interface ApplicantRow extends JobApplicationRow {
  applicant_name: string | null;
  applicant_email: string | null;
  applicant_phone?: string | null;
  whatsapp_number?: string | null;
  cv_url: string | null;
  job_title: string;
}

export interface JobFilters {
  keyword?: string;
  district_slug?: string;
  category_slug?: string;
  job_type?: string;
  salary_min?: number;
  salary_max?: number;
}

export interface JobFilterOptions {
  categories: { slug: string; name: string }[];
  districts: { slug: string; name: string }[];
}

export interface OwnerJob extends JobRow {
  business_name: string;
  business_slug: string;
}
