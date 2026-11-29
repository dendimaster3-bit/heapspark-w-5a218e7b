/**
 * Phase 4 widget helpers: public config, domain check, rate-limit, feedback/review submit.
 * Split from the main widget.server.ts to keep files focused.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function makePublishableClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export type WidgetTab =
  "report_issue" | "request_feature" | "share_feedback" | "leave_review";

export const ALL_TABS: WidgetTab[] = [
  "report_issue",
  "request_feature",
  "share_feedback",
  "leave_review",
];

export interface WidgetConfigPublic {
  business_id: string;
  business_name: string;
  business_slug: string;
  public_key: string;
  enabled: boolean;
  position: string;
  accent: string | null;
  label: string;
  button_style: string;
  icon: string;
  tabs: WidgetTab[];
  show_branding: boolean;
  allowed_domains: string[];
  plan: string;
  public_roadmap: boolean;
}

const businessIdCache = new Map<string, string>();

export async function resolveBusinessId(
  publicKey: string,
): Promise<string | null> {
  if (businessIdCache.has(publicKey)) return businessIdCache.get(publicKey)!;
  const supabase = makePublishableClient();
  const { data } = await supabase
    .from("widget_settings")
    .select("business_id")
    .eq("public_key", publicKey)
    .maybeSingle();
  const id =
    (data as unknown as { business_id?: string } | null)?.business_id ?? null;
  if (id) businessIdCache.set(publicKey, id);
  return id;
}

export async function fetchWidgetConfig(
  publicKey: string,
): Promise<WidgetConfigPublic | null> {
  const supabase = makePublishableClient();
  const { data: ws } = await supabase
    .from("widget_settings")
    .select(
      "id, business_id, public_key, enabled, position, accent, label, button_style, icon, tabs, show_branding, allowed_domains",
    )
    .eq("public_key", publicKey)
    .maybeSingle();
  if (!ws) return null;

  const wsRow = ws as unknown as {
    business_id: string;
    public_key: string;
    enabled: boolean;
    position: string;
    accent: string | null;
    label: string;
    button_style: string;
    icon: string;
    tabs: WidgetTab[];
    show_branding: boolean;
    allowed_domains: string[];
  };
  if (!wsRow.enabled) return null;

  const { data: bus } = await supabase
    .from("businesses")
    .select("id, name, slug, status")
    .eq("id", wsRow.business_id)
    .maybeSingle();
  if (!bus) return null;
  const busRow = bus as unknown as {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
  if (busRow.status !== "active") return null;

  const { canUse, limit } = await import("./features.server");
  const widgetTabsLimit = await limit(busRow.id, "widget_tabs");
  const widgetDomainsLimit = await limit(busRow.id, "widget_domains");
  const brandingRemovable = await canUse(
    busRow.id,
    "widget_branding_removable",
  );
  const publicRoadmap = await canUse(busRow.id, "public_roadmap");

  const ordered = ALL_TABS.filter((t) => (wsRow.tabs ?? []).includes(t));
  // null = unlimited → keep all selected tabs; 0 = none; N = first N
  const domLim = widgetDomainsLimit ?? Infinity;
  const clampedTabs =
    widgetTabsLimit === null
      ? ordered
      : widgetTabsLimit > 0
        ? ordered.slice(0, widgetTabsLimit)
        : ordered;
  const clampedDomains =
    domLim === Infinity
      ? (wsRow.allowed_domains ?? [])
      : (wsRow.allowed_domains ?? []).slice(0, domLim);

  return {
    business_id: busRow.id,
    business_name: busRow.name,
    business_slug: busRow.slug,
    public_key: wsRow.public_key,
    enabled: wsRow.enabled,
    position: wsRow.position,
    accent: wsRow.accent,
    label: wsRow.label,
    button_style: wsRow.button_style || "pill",
    icon: wsRow.icon || "chat",
    tabs: clampedTabs,
    show_branding: brandingRemovable ? wsRow.show_branding : true,
    allowed_domains: clampedDomains,
    plan: "widget",
    public_roadmap: publicRoadmap,
  };
}

export function isDomainAllowed(
  config: WidgetConfigPublic,
  origin: string | null,
  referer: string | null,
): boolean {
  const hosts = new Set<string>();
  for (const d of config.allowed_domains) {
    hosts.add(
      d
        .replace(/^https?:\/\//, "")
        .replace(/\/$/, "")
        .toLowerCase(),
    );
  }
  hosts.add("heapspark.com");
  hosts.add("preview-1794246272879492560.vibepreview.app");
  hosts.add("heapspark-w-5a218e7b.vibepreview.app");

  const candidate = (origin || referer || "").trim();
  if (!candidate) return false;
  try {
    const u = new URL(candidate);
    return hosts.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export async function checkRateLimit(
  publicKey: string,
  ip: string,
  kind: "feedback" | "review",
): Promise<{ ok: boolean; remaining: number }> {
  const db = await adminClient();
  const { count } = await db
    .from("widget_submissions")
    .select("id", { count: "exact", head: true })
    .eq("public_key", publicKey)
    .eq("ip", ip)
    .eq("kind", kind)
    .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  const n = count ?? 0;
  if (n >= 5) return { ok: false, remaining: 0 };
  return { ok: true, remaining: 5 - n - 1 };
}

export async function logSubmission(
  publicKey: string,
  ip: string,
  kind: "feedback" | "review",
): Promise<void> {
  const db = await adminClient();
  await db.from("widget_submissions").insert({
    public_key: publicKey,
    ip,
    kind,
  });
  await db
    .from("widget_submissions")
    .delete()
    .lt(
      "created_at",
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    );
}

export interface FeedbackSubmitInput {
  public_key: string;
  type: "report_issue" | "request_feature" | "share_feedback";
  title: string;
  body?: string;
  page_url?: string;
  screenshot_url?: string;
  email?: string;
  author_name?: string;
  user_id?: string;
}

export async function submitFeedback(
  input: FeedbackSubmitInput,
): Promise<{ ok: boolean; id: string }> {
  const db = await adminClient();
  const businessId = await resolveBusinessId(input.public_key);
  if (!businessId) throw new Error("Invalid widget key.");
  const { data, error } = await db
    .from("feedback_items")
    .insert({
      business_id: businessId,
      type: input.type,
      title: input.title.trim().slice(0, 200),
      body: input.body?.trim().slice(0, 5000) || null,
      page_url: input.page_url?.slice(0, 500) || null,
      screenshot_url: input.screenshot_url?.slice(0, 500) || null,
      user_id: input.user_id ?? null,
      email: input.email?.trim() || null,
      author_name: input.author_name?.trim() || null,
      status: "new",
    })
    .select("id")
    .single();
  if (error) throw new Error(`Failed to submit feedback: ${error.message}`);
  return { ok: true, id: (data as unknown as { id: string }).id };
}

export async function submitFeedbackByBusinessId(input: {
  business_id: string;
  type: "report_issue" | "request_feature" | "share_feedback";
  title: string;
  body?: string;
  page_url?: string;
  email?: string;
  author_name?: string;
  user_id?: string | null;
}): Promise<{ ok: boolean; id: string }> {
  const db = await adminClient();
  const { data, error } = await db
    .from("feedback_items")
    .insert({
      business_id: input.business_id,
      type: input.type,
      title: input.title.trim().slice(0, 200),
      body: input.body?.trim().slice(0, 5000) || null,
      page_url: input.page_url?.slice(0, 500) || null,
      email: input.email?.trim() || null,
      author_name: input.author_name?.trim() || null,
      user_id: input.user_id ?? null,
      status: "new",
    })
    .select("id")
    .single();
  if (error) throw new Error(`Failed to submit feedback: ${error.message}`);

  // Also record in the unified form_submissions table (admin Forms inbox)
  try {
    const { createFormSubmission } = await import("./form-submissions.server");
    await createFormSubmission({
      formType: "contact",
      userId: input.user_id ?? null,
      businessId: input.business_id,
      data: {
        feedback_type: input.type,
        title: input.title,
        body: input.body ?? "",
        email: input.email ?? "",
        author_name: input.author_name ?? "",
        page_url: input.page_url ?? "",
      },
      ip: null,
    });
  } catch {
    /* silent — don't block feedback on the unified log */
  }

  return { ok: true, id: (data as unknown as { id: string }).id };
}

export async function submitWidgetReview(input: {
  public_key: string;
  user_id: string;
  author_name: string;
  author_avatar_url?: string | null;
  rating: number;
  title: string;
  body: string;
  photos?: string[];
}): Promise<{ ok: boolean; id: string }> {
  const { createReview } = await import("./reviews.server");
  const businessId = await resolveBusinessId(input.public_key);
  if (!businessId) throw new Error("Invalid widget key.");
  const rev = await createReview(input.user_id, {
    business_id: businessId,
    rating: input.rating,
    title: input.title,
    body: input.body,
    photos: input.photos,
    source: "widget",
    author_name: input.author_name,
    author_avatar_url: input.author_avatar_url,
  });
  return { ok: true, id: rev.id };
}

export async function fetchWidgetReviews(publicKey: string): Promise<{
  average: number | null;
  total: number;
  reviews: {
    id: string;
    author_name: string;
    author_avatar_url: string | null;
    rating: number;
    title: string;
    body: string;
    created_at: string;
  }[];
}> {
  const businessId = await resolveBusinessId(publicKey);
  if (!businessId) return { average: null, total: 0, reviews: [] };
  const supabase = makePublishableClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, author_name, author_avatar_url, rating, title, body, created_at",
    )
    .eq("business_id", businessId)
    .eq("status", "visible")
    .order("created_at", { ascending: false })
    .limit(5);
  if (error || !data) return { average: null, total: 0, reviews: [] };
  const reviews = data as unknown as {
    id: string;
    author_name: string;
    author_avatar_url: string | null;
    rating: number;
    title: string;
    body: string;
    created_at: string;
  }[];
  const { data: bus } = await supabase
    .from("businesses")
    .select("rating, review_count")
    .eq("id", businessId)
    .maybeSingle();
  const b = bus as unknown as {
    rating: number | null;
    review_count: number;
  } | null;
  return {
    average: b?.rating ?? null,
    total: b?.review_count ?? 0,
    reviews,
  };
}
