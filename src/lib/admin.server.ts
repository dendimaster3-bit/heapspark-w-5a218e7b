/**
 * Phase 8 admin server helpers: overview stats, user management,
 * business management, payments, pricing, audit log.
 * All reads/writes go through the admin client (service_role bypasses RLS).
 */
import type { Database, Json } from "@/integrations/supabase/types";

async function adminClient() {
  const { supabaseAdmin } =
    await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function isSuperadmin(userId: string): Promise<boolean> {
  const db = await adminClient();
  const { data } = await db.rpc("has_role", {
    _user_id: userId,
    _role: "superadmin",
  });
  return !!data;
}

export async function requireSuperadmin(userId: string): Promise<void> {
  const ok = await isSuperadmin(userId);
  if (!ok) throw new Error("Unauthorized: superadmin only.");
}

// ── Audit log ──────────────────────────────────────────────────
export async function writeAudit(
  actorId: string,
  action: string,
  targetType?: string,
  targetId?: string,
  details?: Record<string, unknown>,
): Promise<void> {
  const db = await adminClient();
  await db.from("audit_log").insert({
    actor_id: actorId,
    action,
    target_type: targetType ?? null,
    target_id: targetId ?? null,
    details:
      (details as unknown as import("@/integrations/supabase/types").Json) ??
      null,
  });
}

export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: Json | null;
  created_at: string;
}

export async function fetchAuditLog(limit = 100): Promise<AuditLogRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("audit_log")
    .select("id, actor_id, action, target_type, target_id, details, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as unknown as AuditLogRow[];
}

// ── Overview stats ─────────────────────────────────────────────
export interface OverviewStats {
  users: number;
  activeBusinesses: number;
  activeMembers: number;
  reviews: number;
  openJobs: number;
  liveSales: number;
  liveLaunches: number;
  revenueByProduct: { product_type: string; total: number; count: number }[];
  trends: {
    users: { count: number; delta: number };
    businesses: { count: number; delta: number };
    members: { count: number; delta: number };
    reviews: { count: number; delta: number };
  };
}

export async function fetchOverviewStats(): Promise<OverviewStats> {
  const db = await adminClient();
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [users, businesses, members, reviews, jobs, sales, launches, revenue] =
    await Promise.all([
      db.from("profiles").select("id", { count: "exact", head: true }),
      db
        .from("businesses")
        .select("id", { count: "exact", head: true })
        .eq("status", "active"),
      db
        .from("memberships")
        .select("id", { count: "exact", head: true })
        .eq("status", "active"),
      db.from("reviews").select("id", { count: "exact", head: true }),
      db
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
      db
        .from("business_sales")
        .select("id", { count: "exact", head: true })
        .eq("status", "live"),
      db
        .from("launches")
        .select("id", { count: "exact", head: true })
        .eq("status", "live"),
      db
        .from("payments")
        .select("product_type, amount_rs")
        .eq("status", "paid"),
    ]);

  // 30-day trend counts
  const [newUsers, newBusinesses, newMembers, newReviews] = await Promise.all([
    db
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .gte("created_at", thirtyDaysAgo.toISOString()),
    db
      .from("businesses")
      .select("id", { count: "exact", head: true })
      .gte("created_at", thirtyDaysAgo.toISOString()),
    db
      .from("memberships")
      .select("id", { count: "exact", head: true })
      .gte("created_at", thirtyDaysAgo.toISOString()),
    db
      .from("reviews")
      .select("id", { count: "exact", head: true })
      .gte("created_at", thirtyDaysAgo.toISOString()),
  ]);

  // Revenue by product type
  const revenueMap = new Map<string, { total: number; count: number }>();
  if (revenue.data) {
    for (const p of revenue.data as {
      product_type: string;
      amount_rs: number;
    }[]) {
      const key = p.product_type ?? "other";
      const entry = revenueMap.get(key) ?? { total: 0, count: 0 };
      entry.total += Number(p.amount_rs) || 0;
      entry.count += 1;
      revenueMap.set(key, entry);
    }
  }

  return {
    users: users.count ?? 0,
    activeBusinesses: businesses.count ?? 0,
    activeMembers: members.count ?? 0,
    reviews: reviews.count ?? 0,
    openJobs: jobs.count ?? 0,
    liveSales: sales.count ?? 0,
    liveLaunches: launches.count ?? 0,
    revenueByProduct: Array.from(revenueMap.entries()).map(
      ([product_type, v]) => ({ product_type, ...v }),
    ),
    trends: {
      users: {
        count: users.count ?? 0,
        delta: newUsers.count ?? 0,
      },
      businesses: {
        count: businesses.count ?? 0,
        delta: newBusinesses.count ?? 0,
      },
      members: {
        count: members.count ?? 0,
        delta: newMembers.count ?? 0,
      },
      reviews: {
        count: reviews.count ?? 0,
        delta: newReviews.count ?? 0,
      },
    },
  };
}

// ── User management ────────────────────────────────────────────
export interface AdminUserRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  active_mode: string;
  created_at: string;
  banned: boolean;
  suspended: boolean;
}

export async function fetchAllUsers(): Promise<AdminUserRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("profiles")
    .select("id, full_name, avatar_url, role, active_mode, created_at")
    .order("created_at", { ascending: false });
  if (error) return [];
  const rows = (data ?? []) as unknown as Omit<
    AdminUserRow,
    "email" | "banned" | "suspended"
  >[];

  // Fetch emails from auth.users via the auth admin API (PostgREST can't read auth.users).
  const emailMap = new Map<string, string>();
  try {
    const { data: authUsers } = await db.auth.admin.listUsers();
    if (authUsers?.users) {
      for (const u of authUsers.users) {
        if (u.email) emailMap.set(u.id, u.email);
      }
    }
  } catch {
    // auth admin API unavailable — emails stay null
  }
  return rows.map((r) => ({
    ...r,
    email: emailMap.get(r.id) ?? null,
    banned: false,
    suspended: false,
  }));
}

export async function setUserRole(userId: string, role: string): Promise<void> {
  const db = await adminClient();
  const profileUpdate = {
    role,
  } as Database["public"]["Tables"]["profiles"]["Update"];
  await db.from("profiles").update(profileUpdate).eq("id", userId);
  // Upsert user_roles (role is an app_role enum)
  const existing = await db
    .from("user_roles")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  const roleRow = {
    user_id: userId,
    role: role as never,
  } as Database["public"]["Tables"]["user_roles"]["Insert"];
  if (existing) {
    await db
      .from("user_roles")
      .update({ role: role as never })
      .eq("user_id", userId);
  } else {
    await db.from("user_roles").insert(roleRow);
  }
}

export async function setUserBanned(
  userId: string,
  banned: boolean,
): Promise<void> {
  const db = await adminClient();
  // We store ban status on profiles.role — 'banned' or restore to 'customer'.
  const roleValue = banned ? "banned" : "customer";
  const profileUpdate = {
    role: roleValue,
  } as Database["public"]["Tables"]["profiles"]["Update"];
  await db.from("profiles").update(profileUpdate).eq("id", userId);
}

// ── Business management ────────────────────────────────────────
export interface AdminBusinessRow {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  category_slug: string;
  district_slug: string;
  locality_slug: string;
  status: string;
  is_featured: boolean;
  is_founding_member: boolean;
  is_claimed: boolean;
  owner_email: string | null;
  stand_code: string | null;
  created_at: string;
}

export async function fetchAllBusinesses(): Promise<AdminBusinessRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("businesses")
    .select(
      "id, slug, name, logo, category_slug, district_slug, locality_slug, status, is_featured, is_founding_member, is_claimed, owner_id, stand_code, created_at",
    )
    .order("created_at", { ascending: false });
  if (error) return [];

  const rows = (data ?? []) as unknown as (AdminBusinessRow & {
    owner_id: string | null;
  })[];

  // Fetch owner emails from auth.users via the auth admin API.
  const ownerIds = rows
    .map((r) => r.owner_id)
    .filter((id): id is string => !!id);
  const emailMap = await fetchEmailsForIds(ownerIds);

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    logo: r.logo,
    category_slug: r.category_slug,
    district_slug: r.district_slug,
    locality_slug: r.locality_slug,
    status: r.status,
    is_featured: r.is_featured,
    is_founding_member: r.is_founding_member,
    is_claimed: r.is_claimed,
    stand_code: r.stand_code ?? null,
    created_at: r.created_at,
    owner_email: r.owner_id ? (emailMap.get(r.owner_id) ?? null) : null,
  }));
}

/** Fetch emails for a set of user ids from auth.users via the auth admin API. */
async function fetchEmailsForIds(ids: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  try {
    const db = await adminClient();
    const { data } = await db.auth.admin.listUsers();
    if (data?.users) {
      const idSet = new Set(ids);
      for (const u of data.users) {
        if (u.email && idSet.has(u.id)) map.set(u.id, u.email);
      }
    }
  } catch {
    // auth admin API unavailable — emails stay null
  }
  return map;
}

export async function setBusinessStatus(
  businessId: string,
  status: string,
): Promise<void> {
  const db = await adminClient();
  await db.from("businesses").update({ status }).eq("id", businessId);

  // Notify the owner when their pending listing is approved.
  if (status === "active") {
    const { data: business } = await db
      .from("businesses")
      .select("owner_id, name, slug")
      .eq("id", businessId)
      .maybeSingle();
    const b = business as {
      owner_id?: string | null;
      name?: string;
      slug?: string;
    } | null;
    if (b?.owner_id) {
      try {
        const { notify } = await import("./notifications.server");
        await notify({
          userId: b.owner_id,
          event: "listing-approved",
          title: "Your business is now live on Heapspark!",
          body: `${b.name ?? "Your business"} has been approved and is now visible in the directory.`,
          link: `/business/${b.slug ?? ""}`,
        });
      } catch {
        /* best effort — never block approval */
      }
    }
  }
}

export async function setBusinessFeatured(
  businessId: string,
  isFeatured: boolean,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("businesses")
    .update({ is_featured: isFeatured })
    .eq("id", businessId);
}

export async function setBusinessStandCode(
  businessId: string,
  standCode: string | null,
): Promise<void> {
  const db = await adminClient();
  const code = standCode ? standCode.trim().toUpperCase() : null;
  if (code && code.length !== 5) {
    throw new Error("Stand code must be exactly 5 characters.");
  }
  await db.from("businesses").update({ stand_code: code }).eq("id", businessId);
}

export async function deleteBusiness(businessId: string): Promise<void> {
  const db = await adminClient();
  const { error } = await db.from("businesses").delete().eq("id", businessId);
  if (error) {
    throw new Error(error.message || "Failed to delete business");
  }
}

export async function extendMembership(
  businessId: string,
  days: number,
): Promise<void> {
  const db = await adminClient();
  const { data: membership } = await db
    .from("memberships")
    .select("id, expires_at")
    .eq("business_id", businessId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!membership) return;
  const current = membership.expires_at
    ? new Date(membership.expires_at)
    : new Date();
  const newDate = new Date(current.getTime() + days * 24 * 60 * 60 * 1000);
  await db
    .from("memberships")
    .update({ expires_at: newDate.toISOString() })
    .eq("id", membership.id);
}

export async function transferBusinessOwnership(
  businessId: string,
  newOwnerId: string,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("businesses")
    .update({ owner_id: newOwnerId, is_claimed: true })
    .eq("id", businessId);
}

// ── Payments ────────────────────────────────────────────────────
export interface AdminPaymentRow {
  id: string;
  user_id: string;
  business_id: string | null;
  product_type: string;
  amount_rs: number;
  status: string;
  provider: string;
  paid_at: string | null;
  created_at: string;
  buyer_email: string | null;
}

export async function fetchAllPayments(): Promise<AdminPaymentRow[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("payments")
    .select(
      "id, user_id, business_id, product_type, amount_rs, status, provider, paid_at, created_at",
    )
    .order("created_at", { ascending: false });
  if (error) return [];

  const rows = (data ?? []) as unknown as Omit<
    AdminPaymentRow,
    "buyer_email"
  >[];
  const userIds = rows.map((r) => r.user_id).filter(Boolean) as string[];
  const emailMap = await fetchEmailsForIds(userIds);
  return rows.map((r) => ({
    ...r,
    buyer_email: r.user_id ? (emailMap.get(r.user_id) ?? null) : null,
  }));
}

export async function markPaymentPaid(paymentId: string): Promise<void> {
  const db = await adminClient();
  await db
    .from("payments")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", paymentId);
}

// ── Pricing & settings ─────────────────────────────────────────
export interface SettingsUpdateInput {
  spark_monthly_rs?: number;
  spark_annual_rs?: number;
  blaze_monthly_rs?: number;
  blaze_annual_rs?: number;
  basic_monthly_rs?: number;
  basic_annual_rs?: number;
  pro_monthly_rs?: number;
  pro_annual_rs?: number;
  premium_monthly_rs?: number;
  premium_annual_rs?: number;
  founding_spots?: number;
  sale_listing_rs?: number;
  launch_rs?: number;
  ad_spot_rs?: number;
  featured_business_rs?: number;
  category_spot_rs?: number;
  audit_rs?: number;
  site_1page_rs?: number;
  site_1page_setup_rs?: number;
  site_5page_rs?: number;
  site_5page_setup_rs?: number;
  plan_features?: Json;
  announcement?: string;
}

export async function updateSettings(
  input: Partial<SettingsUpdateInput>,
): Promise<void> {
  const db = await adminClient();
  // Strip undefined fields so we don't null out unchanged prices.
  const clean = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) clean[k] = v;
  }
  await db
    .from("settings")
    .update(
      clean as unknown as Database["public"]["Tables"]["settings"]["Update"],
    )
    .eq("id", 1);
}

// ── Plans management ───────────────────────────────────────────
export interface BusinessWithPlan {
  business_id: string;
  business_name: string;
  plan: string;
  billing_cycle: string | null;
  status: string;
  is_founding: boolean;
  started_at: string;
  expires_at: string | null;
}

export async function fetchBusinessesByPlan(): Promise<BusinessWithPlan[]> {
  const db = await adminClient();
  const { data, error } = await db
    .from("memberships")
    .select(
      "business_id, plan, billing_cycle, status, is_founding, started_at, expires_at",
    )
    .order("created_at", { ascending: false });
  if (error) return [];

  const rows = (data ?? []) as unknown as BusinessWithPlan[];
  const businessIds = rows.map((r) => r.business_id);
  let nameMap = new Map<string, string>();
  if (businessIds.length > 0) {
    const { data: businesses } = await db
      .from("businesses")
      .select("id, name")
      .in("id", businessIds);
    if (businesses) {
      for (const b of businesses as { id: string; name: string }[]) {
        nameMap.set(b.id, b.name);
      }
    }
  }
  return rows.map((r) => ({
    ...r,
    business_name: nameMap.get(r.business_id) ?? "Unknown",
  }));
}

export async function changeBusinessPlan(
  businessId: string,
  plan: string,
  billingCycle: string | null,
): Promise<void> {
  const db = await adminClient();
  // Update current active membership
  await db
    .from("memberships")
    .update({ plan, billing_cycle: billingCycle })
    .eq("business_id", businessId)
    .eq("status", "active");
}

export async function setFoundingStatus(
  businessId: string,
  isFounding: boolean,
): Promise<void> {
  const db = await adminClient();
  await db
    .from("memberships")
    .update({ is_founding: isFounding })
    .eq("business_id", businessId)
    .eq("status", "active");
  await db
    .from("businesses")
    .update({ is_founding_member: isFounding })
    .eq("id", businessId);
}

export async function addCredits(
  businessId: string,
  kind: string,
  amount: number,
): Promise<void> {
  const db = await adminClient();
  await db.from("credits").insert({
    business_id: businessId,
    kind,
    amount,
    reason: "admin_grant",
  });
}
