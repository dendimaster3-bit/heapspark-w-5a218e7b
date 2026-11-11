/**
 * Phase 7 Launchpad — shared formatting helpers (client-safe).
 */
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

export const LAUNCH_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_payment: "Pending payment",
  pending_review: "Pending review",
  scheduled: "Scheduled",
  live: "Live",
  archived: "Archived",
};

export const LAUNCH_STATUS_COLORS: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  pending_payment: "bg-amber-500/10 text-amber-500",
  pending_review: "bg-blue-500/10 text-blue-500",
  scheduled: "bg-purple-500/10 text-purple-500",
  live: "bg-emerald-500/10 text-emerald-500",
  archived: "bg-muted text-muted-foreground",
};

/** Mauritius is UTC+4. Returns the local "today" window in UTC ms. */
export function mauritiusDayWindow(tab: "today" | "week" | "month"): {
  start: number;
  end: number;
} {
  const now = new Date();
  // Current UTC time shifted by +4h = Mauritius local time.
  const muOffset = 4 * 60 * 60 * 1000;
  const muNow = new Date(now.getTime() + muOffset);
  const muToday = new Date(
    Date.UTC(muNow.getUTCFullYear(), muNow.getUTCMonth(), muNow.getUTCDate()),
  );
  const start = muToday.getTime() - muOffset;
  if (tab === "today") {
    return { start, end: start + 24 * 60 * 60 * 1000 };
  }
  if (tab === "week") {
    return { start, end: start + 7 * 24 * 60 * 60 * 1000 };
  }
  // month
  return { start, end: start + 30 * 24 * 60 * 60 * 1000 };
}
