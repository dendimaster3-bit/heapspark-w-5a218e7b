/**
 * Phase 7 Launchpad — DTO types (client-safe).
 */
export type LaunchStatus =
  | "draft"
  | "pending_payment"
  | "pending_review"
  | "scheduled"
  | "live"
  | "archived";

export interface LaunchRow {
  id: string;
  name: string;
  tagline: string;
  description: string;
  url: string | null;
  logo: string | null;
  images: string[];
  launch_date: string;
  business_id: string | null;
  maker_user_id: string;
  upvote_count: number;
  contact_email: string | null;
  contact_whatsapp: string | null;
  status: LaunchStatus;
  payment_id: string | null;
  slug: string;
  created_at: string;
  updated_at: string;
}

/** Public launch with maker + business info and the viewer's upvote state. */
export interface PublicLaunch extends LaunchRow {
  maker_name: string | null;
  business_name: string | null;
  business_slug: string | null;
  has_upvoted: boolean;
  is_live: boolean;
}

export interface LaunchCommentRow {
  id: string;
  launch_id: string;
  user_id: string;
  author_name: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface OwnerLaunch extends LaunchRow {
  business_name: string | null;
  business_slug: string | null;
}

export interface CreateLaunchInput {
  name: string;
  tagline: string;
  description: string;
  url?: string;
  logo?: string;
  images?: string[];
  launch_date: string;
  business_id?: string | null;
  contact_email?: string | null;
  contact_whatsapp?: string | null;
}

export type LaunchTab = "today" | "week" | "month" | "all";
