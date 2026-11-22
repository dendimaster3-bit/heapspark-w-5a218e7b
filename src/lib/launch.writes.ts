/**
 * Phase 7 Launchpad — write helpers (admin client + manual ownership).
 * Create launch, upvote/unupvote, add comment, admin set status.
 * The one-time fee comes from settings.launch_rs (never hard-coded).
 */
import { adminClient, slugify } from "./launch.reads";
import { makeCallbackToken } from "./businesses-crypto.server";
import { canUse, limit } from "./features.server";
import type {
  LaunchRow,
  CreateLaunchInput,
  LaunchStatus,
} from "./launch.types";

type AdminDb = Awaited<ReturnType<typeof adminClient>>;

async function getLaunchFee(): Promise<number> {
  const db = await adminClient();
  const { data, error } = await db
    .from("settings")
    .select("launch_rs")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data) {
    throw new Error("Could not read launch fee from settings.");
  }
  return Number((data as { launch_rs: number }).launch_rs);
}

function uniqueSlug(base: string): string {
  return `${base || "launch"}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface CreateLaunchResult {
  launchId: string;
  slug: string;
  paymentId: string | null;
  callbackToken: string | null;
  amountRs: number;
  requiresPayment: boolean;
}

/**
 * Create a launch. When the maker links a business whose plan includes
 * unlimited launches (Blaze → `launches` = null), the one-time launch fee
 * is waived and the launch goes straight to pending_review (no payment row).
 * Plans with a numeric `launches` limit (e.g. Spark) still pay the fee per
 * launch; Free (launches = 0) is blocked entirely.
 */
export async function createLaunch(
  makerId: string,
  input: CreateLaunchInput,
): Promise<CreateLaunchResult> {
  const db = await adminClient();
  const slug = uniqueSlug(slugify(input.name));
  const fee = await getLaunchFee();

  // Validate linked business ownership if provided, and resolve the plan's
  // launch entitlement so we know whether to charge.
  let launchesLimit: number | null = 0; // null = unlimited
  let linkedBusinessId: string | null = null;
  let hasLaunchCredit = false;
  if (input.business_id) {
    const { data: bus } = await db
      .from("businesses")
      .select("owner_id")
      .eq("id", input.business_id)
      .maybeSingle();
    const b = bus as { owner_id: string } | null;
    if (!b || b.owner_id !== makerId) {
      throw new Error("Unauthorized: you do not own this business.");
    }
    linkedBusinessId = input.business_id;
    const allowed = await canUse(input.business_id, "launches");
    if (!allowed) {
      throw new Error(
        "Your plan does not include launches. Upgrade to post a launch.",
      );
    }
    launchesLimit = await limit(input.business_id, "launches");

    // Check if the business has an unused launch credit (Blaze grants 1/mo).
    const { data: creditRows } = await db
      .from("credits")
      .select("id, kind, amount")
      .eq("business_id", input.business_id)
      .eq("kind", "launch");
    let launchCredits = 0;
    let launchCreditId: string | null = null;
    if (creditRows) {
      for (const r of creditRows as { id: string; amount: number }[]) {
        launchCredits += r.amount;
        if (r.amount > 0 && !launchCreditId) launchCreditId = r.id;
      }
    }
    if (launchCredits > 0) {
      hasLaunchCredit = true;
      // Consume one launch credit: decrement the first positive credit row.
      if (launchCreditId) {
        await db
          .from("credits")
          .update({ amount: 0, reason: "launch_credit_used" })
          .eq("id", launchCreditId);
      }
    }
  }

  // null limit = unlimited launches included → no fee.
  // Otherwise, if the business has a launch credit (Blaze), waive the fee and
  // consume the credit. If no credit and a numeric limit, charge the fee.
  const waiveFee = launchesLimit === null || hasLaunchCredit;
  const status = waiveFee ? "pending_review" : "pending_payment";

  const { data, error } = await db
    .from("launches")
    .insert({
      maker_user_id: makerId,
      business_id: linkedBusinessId ?? null,
      slug,
      name: input.name.trim(),
      tagline: input.tagline.trim(),
      description: input.description.trim(),
      url: input.url ?? null,
      logo: input.logo ?? null,
      images: input.images ?? [],
      launch_date: input.launch_date,
      contact_email: input.contact_email?.trim() || null,
      contact_whatsapp: input.contact_whatsapp?.trim() || null,
      status,
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create launch: ${error?.message}`);
  }
  const launch = data as { id: string; slug: string };

  if (waiveFee) {
    // Blaze (unlimited launches): no payment required.
    return {
      launchId: launch.id,
      slug: launch.slug,
      paymentId: null,
      callbackToken: null,
      amountRs: 0,
      requiresPayment: false,
    };
  }

  // Create a payment row (pending) for the one-time launch fee.
  const { data: payment, error: pErr } = await db
    .from("payments")
    .insert({
      user_id: makerId,
      product_type: "launch",
      product_ref: {
        launch_id: launch.id,
        launch_slug: launch.slug,
        name: input.name,
      },
      amount_rs: fee,
      status: "pending",
      provider: "CRM",
    })
    .select("id")
    .single();
  if (pErr || !payment) {
    throw new Error(`Failed to create payment: ${pErr?.message}`);
  }

  await db
    .from("launches")
    .update({ payment_id: payment.id })
    .eq("id", launch.id);

  return {
    launchId: launch.id,
    slug: launch.slug,
    paymentId: payment.id,
    callbackToken: makeCallbackToken(payment.id),
    amountRs: fee,
    requiresPayment: fee > 0,
  };
}

/** Upvote a launch (insert). Trigger updates upvote_count. */
export async function upvoteLaunch(
  userId: string,
  launchId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  // Block self-upvote.
  const { data: launch } = await db
    .from("launches")
    .select("maker_user_id")
    .eq("id", launchId)
    .maybeSingle();
  const l = launch as { maker_user_id: string } | null;
  if (!l) throw new Error("Launch not found.");
  if (l.maker_user_id === userId) {
    throw new Error("You cannot upvote your own launch.");
  }
  const { error } = await db
    .from("upvotes")
    .insert({ launch_id: launchId, user_id: userId });
  if (error) {
    if (error.code === "23505") return { ok: true }; // already upvoted
    throw new Error(`Failed to upvote: ${error.message}`);
  }
  return { ok: true };
}

/** Remove an upvote (delete). Trigger updates upvote_count. */
export async function unupvoteLaunch(
  userId: string,
  launchId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { error } = await db
    .from("upvotes")
    .delete()
    .eq("user_id", userId)
    .eq("launch_id", launchId);
  if (error) throw new Error(`Failed to remove upvote: ${error.message}`);
  return { ok: true };
}

/** Add a comment to a launch. */
export async function addLaunchComment(
  userId: string,
  launchId: string,
  authorName: string,
  body: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { error } = await db.from("launch_comments").insert({
    launch_id: launchId,
    user_id: userId,
    author_name: authorName.trim(),
    body: body.trim(),
  });
  if (error) throw new Error(`Failed to add comment: ${error.message}`);
  return { ok: true };
}

/** Admin (superadmin) sets a launch status (e.g. schedule / approve). */
export async function setLaunchStatus(
  adminId: string,
  launchId: string,
  status: LaunchStatus,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: isAdmin } = await db.rpc("has_role", {
    _user_id: adminId,
    _role: "superadmin",
  });
  if (!isAdmin) throw new Error("Unauthorized: superadmin only.");
  const { error } = await db
    .from("launches")
    .update({ status })
    .eq("id", launchId);
  if (error)
    throw new Error(`Failed to update launch status: ${error.message}`);
  return { ok: true };
}

/** Maker edits their own launch (pre-live only). */
export async function updateLaunch(
  makerId: string,
  launchId: string,
  patch: Partial<CreateLaunchInput>,
): Promise<LaunchRow> {
  const db = await adminClient();
  const { data: existing } = await db
    .from("launches")
    .select("id, maker_user_id, status")
    .eq("id", launchId)
    .maybeSingle();
  const ex = existing as {
    id: string;
    maker_user_id: string;
    status: string;
  } | null;
  if (!ex) throw new Error("Launch not found.");
  if (ex.maker_user_id !== makerId) {
    throw new Error("Unauthorized: you do not own this launch.");
  }
  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) update.name = patch.name.trim();
  if (patch.tagline !== undefined) update.tagline = patch.tagline.trim();
  if (patch.description !== undefined)
    update.description = patch.description.trim();
  if (patch.url !== undefined) update.url = patch.url;
  if (patch.logo !== undefined) update.logo = patch.logo;
  if (patch.images !== undefined) update.images = patch.images;
  if (patch.launch_date !== undefined) update.launch_date = patch.launch_date;
  if (patch.business_id !== undefined) update.business_id = patch.business_id;
  if (patch.contact_email !== undefined)
    update.contact_email = patch.contact_email?.trim() || null;
  if (patch.contact_whatsapp !== undefined)
    update.contact_whatsapp = patch.contact_whatsapp?.trim() || null;

  const { data, error } = await db
    .from("launches")
    .update(update)
    .eq("id", launchId)
    .select(
      "id, name, tagline, description, url, logo, images, launch_date, business_id, maker_user_id, upvote_count, contact_email, contact_whatsapp, status, payment_id, slug, created_at, updated_at",
    )
    .single();
  if (error) throw new Error(`Failed to update launch: ${error.message}`);
  return data as unknown as LaunchRow;
}
