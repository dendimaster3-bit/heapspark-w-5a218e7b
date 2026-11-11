/**
 * Phase 5 jobs — shared formatting helpers (client-safe).
 */
export const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  temporary: "Temporary",
  internship: "Internship",
};

export function jobTypeLabel(t: string): string {
  return JOB_TYPE_LABELS[t] ?? t;
}

export function formatSalary(j: {
  salary_min_rs: number | null;
  salary_max_rs: number | null;
  salary_visible: boolean;
}): string {
  if (!j.salary_visible) return "Salary not disclosed";
  const min = j.salary_min_rs;
  const max = j.salary_max_rs;
  if (min != null && max != null)
    return `Rs ${min.toLocaleString()} – Rs ${max.toLocaleString()}`;
  if (min != null) return `Rs ${min.toLocaleString()}+`;
  if (max != null) return `Up to Rs ${max.toLocaleString()}`;
  return "Salary not disclosed";
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}
