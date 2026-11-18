import { createClient } from "@supabase/supabase-js";

export interface DashboardTaskItem {
  id: string;
  name: string;
  detail: string;
  count: number;
  iconName:
    | "Bank"
    | "Briefcase"
    | "Star"
    | "MessageSquare"
    | "User"
    | "Users"
    | "Store"
    | "Shield"
    | "Handshake"
    | "Gift"
    | "Edit"
    | "Phone"
    | "CreditCard";
  link: string;
}

export interface DashboardTasksResult {
  total: number;
  tasks: DashboardTaskItem[];
}

function getAdminClient() {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Computes live tasks for Customer mode.
 * Shows:
 * 1. Add bank details to get paid (when available referral earnings > 0 and no bank account configured)
 * 2. Respond to employers (job applications that are shortlisted or interviewing)
 * 3. Review businesses you contacted (enquiries or claims without a review yet)
 * 4. Read replies to your feedback (feedback with owner comments/status updates)
 * 5. Finish your profile (missing phone or avatar)
 */
export async function getCustomerTasksServer(
  userId: string,
): Promise<DashboardTasksResult> {
  const admin = getAdminClient();

  const tasks: DashboardTaskItem[] = [];

  // 1. Referral earnings & bank details
  const [earningsRes, payoutAccRes] = await Promise.all([
    admin
      .from("referral_earnings")
      .select("amount_rs, status, available_at")
      .eq("user_id", userId)
      .eq("status", "available"),
    admin
      .from("payout_accounts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  const availableEarnings = (earningsRes.data || []).reduce(
    (acc, curr) => acc + (Number(curr.amount_rs) || 0),
    0,
  );
  if (availableEarnings > 0 && !payoutAccRes.data) {
    tasks.push({
      id: "customer_bank_details",
      name: "Add bank details to get paid",
      detail: `Rs ${availableEarnings.toLocaleString()} in referral rewards is ready`,
      count: 1,
      iconName: "Bank",
      link: "/dashboard/referrals",
    });
  }

  // 2. Respond to employers (applications status in 'shortlisted' or 'interview')
  const { data: apps } = await admin
    .from("job_applications")
    .select("id, status, job_id, jobs(title)")
    .eq("user_id", userId)
    .in("status", ["shortlisted", "interview"]);

  if (apps && apps.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const firstJob = (apps[0] as any).jobs?.title || "Shortlisted position";
    tasks.push({
      id: "customer_job_responses",
      name: "Respond to employers",
      detail: `Shortlisted for ${firstJob}`,
      count: apps.length,
      iconName: "Briefcase",
      link: "/dashboard/job-applications",
    });
  }

  // 3. Review businesses you contacted / saved
  const { data: savedBiz } = await admin
    .from("saved_businesses")
    .select("business_id, businesses(name, slug)")
    .eq("user_id", userId)
    .limit(5);

  if (savedBiz && savedBiz.length > 0) {
    // Check if user already reviewed these
    const bizIds = savedBiz.map((s) => s.business_id);
    const { data: reviewed } = await admin
      .from("reviews")
      .select("business_id")
      .eq("user_id", userId)
      .in("business_id", bizIds);

    const reviewedIds = new Set((reviewed || []).map((r) => r.business_id));
    const unreviewed = savedBiz.filter((s) => !reviewedIds.has(s.business_id));

    if (unreviewed.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const names = unreviewed
        .slice(0, 2)
        .map((s: any) => s.businesses?.name)
        .filter(Boolean)
        .join(", ");
      tasks.push({
        id: "customer_review_contacted",
        name: "Review businesses you contacted",
        detail: names ? `${names}` : "Share your experience with local places",
        count: unreviewed.length,
        iconName: "Star",
        link: "/reviews",
      });
    }
  }

  // 4. Read replies to feedback (feedback with replies or status changes)
  const { data: myFeedback } = await admin
    .from("feedback_items")
    .select("id, title, status, feedback_comments(id)")
    .eq("user_id", userId)
    .in("status", ["planned", "in_progress", "done"])
    .limit(10);

  if (myFeedback && myFeedback.length > 0) {
    tasks.push({
      id: "customer_feedback_replies",
      name: "Read replies to your feedback",
      detail: "Businesses have updated your requests",
      count: myFeedback.length,
      iconName: "MessageSquare",
      link: "/dashboard/my-feedback",
    });
  }

  // 5. Finish your profile
  const { data: profile } = await admin
    .from("profiles")
    .select("phone, avatar_url, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (profile && (!profile.phone || !profile.avatar_url)) {
    const missing = [];
    if (!profile.phone) missing.push("phone number");
    if (!profile.avatar_url) missing.push("photo");
    tasks.push({
      id: "customer_finish_profile",
      name: "Finish your profile",
      detail: `Add a ${missing.join(" and ")}`,
      count: missing.length,
      iconName: "User",
      link: "/dashboard/settings",
    });
  }

  const total = tasks.reduce((acc, t) => acc + t.count, 0);
  return { total, tasks };
}

/**
 * Computes live tasks for Business mode.
 * Shows:
 * 1. Reply to reviews (reviews awaiting owner reply)
 * 2. Review new applicants (unread or pending job applicants for this business)
 * 3. Sort new feedback (feedback_items in 'new' status)
 * 4. Answer buyer enquiries (for-sale listing enquiries)
 * 5. Complete your profile (missing opening hours, gallery photos, phone, etc.)
 */
export async function getBusinessTasksServer(
  userId: string,
  selectedBusinessId?: string | null,
): Promise<DashboardTasksResult> {
  const admin = getAdminClient();
  const tasks: DashboardTaskItem[] = [];

  // Determine target business
  let businessId = selectedBusinessId;
  if (!businessId) {
    const { data: myBiz } = await admin
      .from("businesses")
      .select("id")
      .eq("owner_id", userId)
      .limit(1);
    businessId = myBiz?.[0]?.id;
  }

  if (!businessId) {
    return { total: 0, tasks: [] };
  }

  // 1. Reply to reviews (published reviews with owner_reply IS NULL)
  const { data: pendingReviews } = await admin
    .from("reviews")
    .select("id, created_at")
    .eq("business_id", businessId)
    .eq("status", "published")
    .is("owner_reply", null)
    .order("created_at", { ascending: true });

  if (pendingReviews && pendingReviews.length > 0) {
    const oldest = new Date(pendingReviews[0].created_at);
    const diffDays = Math.floor(
      (Date.now() - oldest.getTime()) / (1000 * 3600 * 24),
    );
    const waitingText =
      diffDays === 0
        ? "Received today"
        : diffDays < 7
          ? `Oldest waiting ${diffDays} day${diffDays === 1 ? "" : "s"}`
          : `Oldest waiting ${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) === 1 ? "" : "s"}`;

    tasks.push({
      id: "biz_reply_reviews",
      name: "Reply to reviews",
      detail: waitingText,
      count: pendingReviews.length,
      iconName: "Star",
      link: "/dashboard/reviews?filter=awaiting_reply",
    });
  }

  // 2. Review new applicants (jobs belonging to business with applicants status 'applied')
  const { data: bizJobs } = await admin
    .from("jobs")
    .select("id, title")
    .eq("business_id", businessId);

  if (bizJobs && bizJobs.length > 0) {
    const jobIds = bizJobs.map((j) => j.id);
    const { data: pendingApps } = await admin
      .from("job_applications")
      .select("id, job_id")
      .in("job_id", jobIds)
      .eq("status", "applied");

    if (pendingApps && pendingApps.length > 0) {
      const titles = bizJobs
        .slice(0, 2)
        .map((j) => j.title)
        .join(" and ");
      tasks.push({
        id: "biz_review_applicants",
        name: "Review new applicants",
        detail: titles || "New candidates waiting for response",
        count: pendingApps.length,
        iconName: "Users",
        link: "/dashboard/job-applications?status=applied",
      });
    }
  }

  // 3. Sort new feedback (feedback items with status 'new')
  const { data: newFeedback } = await admin
    .from("feedback_items")
    .select("id, type")
    .eq("business_id", businessId)
    .eq("status", "new");

  if (newFeedback && newFeedback.length > 0) {
    const issues = newFeedback.filter((f) => f.type === "issue").length;
    const requests = newFeedback.filter((f) => f.type === "feature").length;
    const parts = [];
    if (issues) parts.push(`${issues} issue${issues === 1 ? "" : "s"}`);
    if (requests) parts.push(`${requests} request${requests === 1 ? "" : "s"}`);
    tasks.push({
      id: "biz_sort_feedback",
      name: "Sort new feedback",
      detail: parts.join(", ") || "Feedback awaiting review",
      count: newFeedback.length,
      iconName: "MessageSquare",
      link: "/dashboard/feedback-board?status=new",
    });
  }

  // 4. Answer buyer enquiries (for-sale listings)
  const { data: sales } = await admin
    .from("business_sales")
    .select("id")
    .eq("business_id", businessId);

  if (sales && sales.length > 0) {
    // If enquiries are tracked in leads or messages
    const { data: enquiries } = await admin
      .from("leads")
      .select("id")
      .eq("business_id", businessId)
      .eq("status", "new");

    if (enquiries && enquiries.length > 0) {
      tasks.push({
        id: "biz_buyer_enquiries",
        name: "Answer buyer enquiries",
        detail: "On your For Sale listing",
        count: enquiries.length,
        iconName: "Store",
        link: "/dashboard/for-sale",
      });
    }
  }

  // 5. Complete your profile
  const { data: biz } = await admin
    .from("businesses")
    .select("phone, whatsapp, photos, gallery, description")
    .eq("id", businessId)
    .single();

  if (biz) {
    const missing: string[] = [];
    if (!biz.phone && !biz.whatsapp) missing.push("contact number");
    const photoCount = (biz.gallery || biz.photos || []).length;
    if (photoCount < 3) missing.push(`${3 - photoCount} more photos`);
    if (!biz.description) missing.push("business description");

    if (missing.length > 0) {
      tasks.push({
        id: "biz_complete_profile",
        name: "Complete your profile",
        detail: `Add ${missing.join(" and ")}`,
        count: missing.length,
        iconName: "Edit",
        link: "/dashboard/business-profile",
      });
    }
  }

  const total = tasks.reduce((acc, t) => acc + t.count, 0);
  return { total, tasks };
}

/**
 * Computes live tasks for Superadmin mode.
 * Shows:
 * 1. Confirm pending payouts (referral bank transfers waiting approval)
 * 2. Respond to partners (partner deliverables & messages due)
 * 3. Review new applications (pending partner applications + pending business claims)
 * 4. Moderation queue (reported reviews, listings, launches)
 * 5. Confirm barter deliveries (barter deliverables due confirmation)
 * 6. Contact new leads (smart website, audit, contact leads)
 */
export async function getAdminTasksServer(
  userId: string,
): Promise<DashboardTasksResult> {
  const admin = getAdminClient();

  // Verify superadmin privilege
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (profile?.role !== "superadmin") {
    return { total: 0, tasks: [] };
  }

  const tasks: DashboardTaskItem[] = [];

  // 1. Confirm pending payouts
  const { data: payouts } = await admin
    .from("referral_payouts")
    .select("id, amount_rs")
    .eq("status", "requested");

  if (payouts && payouts.length > 0) {
    const sum = payouts.reduce((acc, p) => acc + (Number(p.amount_rs) || 0), 0);
    tasks.push({
      id: "admin_pending_payouts",
      name: "Confirm pending payouts",
      detail: `Referral bank transfers · Rs ${sum.toLocaleString()}`,
      count: payouts.length,
      iconName: "CreditCard",
      link: "/dashboard/admin-referrals?tab=payouts",
    });
  }

  // 2. Respond to partners (deliverables & slots needing attention)
  const { data: partnerDeliverables } = await admin
    .from("partner_deliverables")
    .select("id, report_sent, payment_status")
    .eq("report_sent", false);

  const dueDeliverables = (partnerDeliverables || []).length;
  if (dueDeliverables > 0) {
    tasks.push({
      id: "admin_partner_deliverables",
      name: "Respond to partners",
      detail: "Deliverables and monthly reports due",
      count: dueDeliverables,
      iconName: "Handshake",
      link: "/dashboard/admin-partners?tab=deliverables",
    });
  }

  // 3. Review new applications (pending partner apps + pending claims + pending businesses)
  const [partnerApps, pendingClaims, pendingBiz] = await Promise.all([
    admin.from("partner_applications").select("id").eq("status", "pending"),
    admin.from("business_claims").select("id").eq("status", "pending"),
    admin.from("businesses").select("id").eq("status", "pending"),
  ]);

  const pAppCount = (partnerApps.data || []).length;
  const pClaimCount = (pendingClaims.data || []).length;
  const pBizCount = (pendingBiz.data || []).length;
  const appTotal = pAppCount + pClaimCount + pBizCount;

  if (appTotal > 0) {
    const breakdown = [];
    if (pBizCount)
      breakdown.push(`${pBizCount} business${pBizCount === 1 ? "" : "es"}`);
    if (pAppCount)
      breakdown.push(`${pAppCount} partner slot${pAppCount === 1 ? "" : "s"}`);
    if (pClaimCount)
      breakdown.push(`${pClaimCount} claim${pClaimCount === 1 ? "" : "s"}`);
    tasks.push({
      id: "admin_review_applications",
      name: "Review new applications",
      detail: breakdown.join(", ") || "New submissions awaiting approval",
      count: appTotal,
      iconName: "Users",
      link: "/dashboard/businesses?status=pending",
    });
  }

  // 4. Moderation queue (pending / reported reviews)
  const { data: modReviews } = await admin
    .from("reviews")
    .select("id")
    .eq("status", "pending");

  const modCount = (modReviews || []).length;
  if (modCount > 0) {
    tasks.push({
      id: "admin_moderation_queue",
      name: "Moderation queue",
      detail: "Reported reviews, listings, launches",
      count: modCount,
      iconName: "Shield",
      link: "/dashboard/moderation",
    });
  }

  // 5. Confirm barter deliveries
  const { data: activeBarters } = await admin
    .from("barter_deals")
    .select("id, business_name")
    .eq("status", "approved");

  if (activeBarters && activeBarters.length > 0) {
    const names = activeBarters
      .slice(0, 2)
      .map((b) => b.business_name)
      .join(", ");
    tasks.push({
      id: "admin_barter_deliveries",
      name: "Confirm barter deliveries",
      detail: names || "Active barter partners",
      count: activeBarters.length,
      iconName: "Handshake",
      link: "/dashboard/admin-partners?tab=barter",
    });
  }

  // 6. Contact new leads (leads in 'new' status)
  const { data: newLeads } = await admin
    .from("leads")
    .select("id, lead_type")
    .eq("status", "new");

  if (newLeads && newLeads.length > 0) {
    tasks.push({
      id: "admin_contact_leads",
      name: "Contact new leads",
      detail: "Smart Website, Audit, Contact requests",
      count: newLeads.length,
      iconName: "Phone",
      link: "/dashboard/businesses",
    });
  }

  const total = tasks.reduce((acc, t) => acc + t.count, 0);
  return { total, tasks };
}
