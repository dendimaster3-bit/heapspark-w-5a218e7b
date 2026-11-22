/**
 * Phase 6 businesses-for-sale — write helpers (admin client + manual ownership).
 * Create/update listings, create enquiry, update enquiry status, save/unsave.
 * The one-time publishing fee comes from settings.sale_listing_rs (never hard-coded).
 * Blaze (sale_listings = null / unlimited) has the fee waived.
 */
import { adminClient, slugify } from "./sale.reads";
import { makeCallbackToken } from "./businesses-crypto.server";
import type {
  SaleListingRow,
  CreateSaleListingInput,
  UpdateSaleListingInput,
  SaleStatus,
} from "./sale.types";

type AdminDb = Awaited<ReturnType<typeof adminClient>>;

async function getSaleListingFee(): Promise<number> {
  const db = await adminClient();
  const { data, error } = await db
    .from("settings")
    .select("sale_listing_rs")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data) {
    throw new Error("Could not read sale listing fee from settings.");
  }
  return Number((data as { sale_listing_rs: number }).sale_listing_rs);
}

function uniqueSlug(base: string): string {
  return `${base || "business-for-sale"}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface CreateSaleResult {
  listingId: string;
  slug: string;
  paymentId: string | null;
  callbackToken: string | null;
  amountRs: number;
  requiresPayment: boolean;
}

/** Create a draft listing. Payment is taken next (pending_payment).
 *  Blaze (sale_listings = null / unlimited) has the fee waived and goes
 *  straight to pending_review. Plans with a numeric limit still pay.
 *  The entitlement is resolved from the linked business when one is provided,
 *  otherwise from any of the seller's businesses that has an active paid
 *  membership with unlimited sale listings (so a Blaze member is never
 *  charged even when the listing isn't linked to a Heapspark business). */
export async function createSaleListing(
  sellerId: string,
  input: CreateSaleListingInput,
): Promise<CreateSaleResult> {
  const db = await adminClient();
  const slug = uniqueSlug(slugify(input.title));
  const fee = await getSaleListingFee();

  // Resolve the sale-listing entitlement across ANY business owned by the seller.
  // Query the membership + plan_features DIRECTLY with the admin client so a
  // Blaze member (sale_listings = null / unlimited) is never charged, even when
  // the listing isn't linked to a Heapspark business.
  const { data: ownedBusinesses } = await db
    .from("businesses")
    .select("id")
    .eq("owner_id", sellerId);

  const candidateBizIds: string[] = [];
  if (input.business_id) candidateBizIds.push(input.business_id);
  if (ownedBusinesses) {
    for (const b of ownedBusinesses as { id: string }[]) {
      if (!candidateBizIds.includes(b.id)) candidateBizIds.push(b.id);
    }
  }

  // Read plan_features once (admin client bypasses RLS on settings).
  const { data: settingsRow } = await db
    .from("settings")
    .select("plan_features")
    .eq("id", 1)
    .maybeSingle();
  const matrix = ((
    settingsRow as {
      plan_features?: Record<string, Record<string, unknown>>;
    } | null
  )?.plan_features ?? {}) as Record<string, Record<string, unknown>>;

  let waiveFee = false;

  for (const bizId of candidateBizIds) {
    // Query the active membership directly (admin client bypasses RLS).
    const { data: membership } = await db
      .from("memberships")
      .select("plan, status, expires_at")
      .eq("business_id", bizId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const m = membership as { plan?: string; expires_at?: string } | null;
    if (!m) continue;

    // Skip expired memberships.
    if (m.expires_at && new Date(m.expires_at).getTime() < Date.now()) continue;

    const raw = (m.plan ?? "free").toLowerCase();
    let planKey = "free";
    if (raw === "spark" || raw === "basic") planKey = "spark";
    else if (raw === "blaze" || raw === "pro" || raw === "premium")
      planKey = "blaze";

    const saleListingsVal = matrix[planKey]?.sale_listings;
    // null = unlimited → Blaze → waive the fee.
    if (saleListingsVal === null || saleListingsVal === undefined) {
      waiveFee = true;
      break;
    }
  }

  const status = waiveFee ? "pending_review" : "pending_payment";

  const { data, error } = await db
    .from("business_sales")
    .insert({
      seller_id: sellerId,
      business_id: input.business_id ?? null,
      slug,
      title: input.title.trim(),
      industry: input.industry.trim(),
      district_slug: input.district_slug,
      locality_slug: input.locality_slug ?? null,
      asking_price_rs: input.asking_price_rs,
      annual_revenue_rs: input.annual_revenue_rs ?? null,
      annual_profit_rs: input.annual_profit_rs ?? null,
      reason_for_selling: input.reason_for_selling ?? null,
      description: input.description ?? null,
      photos: input.photos ?? [],
      is_confidential: input.is_confidential ?? false,
      contact_email: input.contact_email?.trim() || null,
      contact_whatsapp: input.contact_whatsapp?.trim() || null,
      status,
    })
    .select(SALE_SELECT_FULL)
    .single();

  if (error || !data) {
    throw new Error(`Failed to create listing: ${error?.message}`);
  }
  const listing = data as unknown as SaleListingRow;

  if (waiveFee) {
    // Blaze (unlimited sale listings): no payment required.
    return {
      listingId: listing.id,
      slug: listing.slug,
      paymentId: null,
      callbackToken: null,
      amountRs: 0,
      requiresPayment: false,
    };
  }

  // Create a payment row (pending) for the one-time publishing fee.
  const { data: payment, error: pErr } = await db
    .from("payments")
    .insert({
      user_id: sellerId,
      product_type: "sale_listing",
      product_ref: {
        listing_id: listing.id,
        listing_slug: listing.slug,
        title: listing.title,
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

  // Link the payment id onto the listing.
  await db
    .from("business_sales")
    .update({ payment_id: payment.id })
    .eq("id", listing.id);

  return {
    listingId: listing.id,
    slug: listing.slug,
    paymentId: payment.id,
    callbackToken: makeCallbackToken(payment.id),
    amountRs: fee,
    requiresPayment: fee > 0,
  };
}

const SALE_SELECT_FULL =
  "id, seller_id, business_id, slug, title, industry, district_slug, locality_slug, asking_price_rs, annual_revenue_rs, annual_profit_rs, reason_for_selling, description, photos, is_confidential, contact_email, contact_whatsapp, status, payment_id, created_at, updated_at";

export async function updateSaleListing(
  sellerId: string,
  input: UpdateSaleListingInput,
): Promise<SaleListingRow> {
  const db = await adminClient();
  const { listing_id, ...patch } = input;
  const { data: existing } = await db
    .from("business_sales")
    .select("id, seller_id, status")
    .eq("id", listing_id)
    .maybeSingle();
  const ex = existing as {
    id: string;
    seller_id: string;
    status: string;
  } | null;
  if (!ex) throw new Error("Listing not found.");
  if (ex.seller_id !== sellerId) {
    throw new Error("Unauthorized: you do not own this listing.");
  }

  const update: Record<string, unknown> = {};
  if (patch.title !== undefined) update.title = patch.title.trim();
  if (patch.industry !== undefined) update.industry = patch.industry.trim();
  if (patch.district_slug !== undefined)
    update.district_slug = patch.district_slug;
  if (patch.locality_slug !== undefined)
    update.locality_slug = patch.locality_slug;
  if (patch.asking_price_rs !== undefined)
    update.asking_price_rs = patch.asking_price_rs;
  if (patch.annual_revenue_rs !== undefined)
    update.annual_revenue_rs = patch.annual_revenue_rs;
  if (patch.annual_profit_rs !== undefined)
    update.annual_profit_rs = patch.annual_profit_rs;
  if (patch.reason_for_selling !== undefined)
    update.reason_for_selling = patch.reason_for_selling;
  if (patch.description !== undefined) update.description = patch.description;
  if (patch.photos !== undefined) update.photos = patch.photos;
  if (patch.is_confidential !== undefined)
    update.is_confidential = patch.is_confidential;
  if (patch.business_id !== undefined) update.business_id = patch.business_id;
  if (patch.contact_email !== undefined)
    update.contact_email = patch.contact_email?.trim() || null;
  if (patch.contact_whatsapp !== undefined)
    update.contact_whatsapp = patch.contact_whatsapp?.trim() || null;
  if (patch.status !== undefined) update.status = patch.status;

  const { data, error } = await db
    .from("business_sales")
    .update(update)
    .eq("id", listing_id)
    .select(SALE_SELECT_FULL)
    .single();
  if (error) throw new Error(`Failed to update listing: ${error.message}`);
  return data as unknown as SaleListingRow;
}

export async function setSaleListingStatus(
  sellerId: string,
  listingId: string,
  status: SaleStatus,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  // Allow the listing owner OR a superadmin to change status.
  const { data: existing } = await db
    .from("business_sales")
    .select("seller_id")
    .eq("id", listingId)
    .maybeSingle();
  const ex = existing as { seller_id: string } | null;
  if (!ex) throw new Error("Listing not found.");

  let authorized = ex.seller_id === sellerId;
  if (!authorized) {
    const { data: isAdmin } = await db.rpc("has_role", {
      _user_id: sellerId,
      _role: "superadmin",
    });
    authorized = !!isAdmin;
  }
  if (!authorized) {
    throw new Error("Unauthorized: you do not own this listing.");
  }
  const { error } = await db
    .from("business_sales")
    .update({ status })
    .eq("id", listingId);
  if (error) throw new Error(`Failed to update status: ${error.message}`);
  return { ok: true };
}

export async function createSaleEnquiry(
  buyerId: string,
  listingId: string,
  message: string,
  ndaAccepted: boolean,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: listing } = await db
    .from("business_sales")
    .select("id, is_confidential, status")
    .eq("id", listingId)
    .maybeSingle();
  const l = listing as {
    id: string;
    is_confidential: boolean;
    status: string;
  } | null;
  if (!l) throw new Error("Listing not found.");
  if (!["live", "under_offer"].includes(l.status)) {
    throw new Error("This listing is no longer accepting enquiries.");
  }
  if (l.is_confidential && !ndaAccepted) {
    throw new Error(
      "You must accept the NDA to enquire on this confidential listing.",
    );
  }
  const { error } = await db.from("sale_enquiries").insert({
    listing_id: listingId,
    buyer_id: buyerId,
    message: message.trim(),
    nda_accepted: ndaAccepted,
    status: "new",
  });
  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already enquired on this listing.");
    }
    throw new Error(`Failed to send enquiry: ${error.message}`);
  }
  return { ok: true };
}

export async function updateEnquiryStatus(
  sellerId: string,
  enquiryId: string,
  status: "new" | "contacted" | "approved" | "rejected",
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { data: enq } = await db
    .from("sale_enquiries")
    .select("id, listing_id")
    .eq("id", enquiryId)
    .maybeSingle();
  const e = enq as { id: string; listing_id: string } | null;
  if (!e) throw new Error("Enquiry not found.");
  const { data: listing } = await db
    .from("business_sales")
    .select("seller_id")
    .eq("id", e.listing_id)
    .maybeSingle();
  const l = listing as { seller_id: string } | null;
  if (!l || l.seller_id !== sellerId) {
    throw new Error("Unauthorized: you do not own this listing.");
  }
  const update: Record<string, unknown> = { status };
  if (status === "approved") update.approved_at = new Date().toISOString();
  const { error } = await db
    .from("sale_enquiries")
    .update(update)
    .eq("id", enquiryId);
  if (error) throw new Error(`Failed to update enquiry: ${error.message}`);
  return { ok: true };
}

export async function saveSaleListing(
  userId: string,
  listingId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { error } = await db
    .from("sale_saved")
    .insert({ listing_id: listingId, user_id: userId });
  if (error) {
    if (error.code === "23505") return { ok: true }; // already saved
    throw new Error(`Failed to save listing: ${error.message}`);
  }
  return { ok: true };
}

export async function unsaveSaleListing(
  userId: string,
  listingId: string,
): Promise<{ ok: boolean }> {
  const db = await adminClient();
  const { error } = await db
    .from("sale_saved")
    .delete()
    .eq("user_id", userId)
    .eq("listing_id", listingId);
  if (error)
    throw new Error(`Failed to remove saved listing: ${error.message}`);
  return { ok: true };
}
