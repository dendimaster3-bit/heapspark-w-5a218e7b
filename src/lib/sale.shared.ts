/**
 * Phase 6 businesses-for-sale — shared formatting helpers (client-safe).
 */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 70);
}

export function formatRs(n: number | null | undefined): string {
  if (n == null) return "—";
  return `Rs ${Number(n).toLocaleString()}`;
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

export const SALE_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_payment: "Pending payment",
  pending_review: "Pending review",
  live: "Live",
  under_offer: "Under offer",
  sold: "Sold",
  withdrawn: "Withdrawn",
};

export const SALE_STATUS_COLORS: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  pending_payment: "bg-amber-500/10 text-amber-500",
  pending_review: "bg-blue-500/10 text-blue-500",
  live: "bg-emerald-500/10 text-emerald-500",
  under_offer: "bg-purple-500/10 text-purple-500",
  sold: "bg-muted text-muted-foreground",
  withdrawn: "bg-muted text-muted-foreground",
};

export const ENQUIRY_STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  approved: "Approved",
  rejected: "Rejected",
};

export const ENQUIRY_STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-500",
  contacted: "bg-amber-500/10 text-amber-500",
  approved: "bg-emerald-500/10 text-emerald-500",
  rejected: "bg-red-500/10 text-red-500",
};
