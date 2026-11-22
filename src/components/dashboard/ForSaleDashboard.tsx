import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Plus, Pencil, Users, CreditCard, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getOwnerSales,
  getEnquiriesForListing,
  createSaleListingFn,
  updateSaleListingFn,
  setSaleListingStatusFn,
  updateEnquiryStatusFn,
  type SaleListingRow,
  type SaleEnquiryWithBuyer,
} from "@/lib/sale.functions";
import { getMyBusinesses } from "@/lib/directory.functions";
import { getMyActivePlan } from "@/lib/features.functions";
import {
  formatRs,
  SALE_STATUS_LABELS,
  SALE_STATUS_COLORS,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_STATUS_COLORS,
} from "@/lib/sale.shared";
import { toast } from "sonner";

interface DistrictLite {
  slug: string;
  name: string;
}

export function ForSaleDashboard({ districts }: { districts: DistrictLite[] }) {
  const queryClient = useQueryClient();
  const fetchSales = useServerFn(getOwnerSales);
  const fetchEnquiries = useServerFn(getEnquiriesForListing);
  const fetchMyBusinesses = useServerFn(getMyBusinesses);
  const fetchMyActivePlan = useServerFn(getMyActivePlan);
  const createFn = useServerFn(createSaleListingFn);
  const updateFn = useServerFn(updateSaleListingFn);
  const statusFn = useServerFn(setSaleListingStatusFn);
  const enquiryStatusFn = useServerFn(updateEnquiryStatusFn);

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<SaleListingRow | null>(null);
  const [enquiriesFor, setEnquiriesFor] = useState<string | null>(null);

  const { data: myBusinesses } = useQuery({
    queryKey: ["my-businesses-forsale"],
    queryFn: () => fetchMyBusinesses(),
    staleTime: 1000 * 60,
  });

  const { data: activePlanData } = useQuery({
    queryKey: ["my-active-plan-forsale"],
    queryFn: () => fetchMyActivePlan(),
    staleTime: 1000 * 60,
  });

  const isBlazeMember = activePlanData?.plan === "blaze";

  const { data: sales, isLoading } = useQuery({
    queryKey: ["owner-sales"],
    queryFn: () => fetchSales(),
    staleTime: 1000 * 30,
  });

  const { data: enquiries } = useQuery({
    queryKey: ["sale-enquiries", enquiriesFor],
    queryFn: () => fetchEnquiries({ data: { listing_id: enquiriesFor! } }),
    enabled: !!enquiriesFor,
    staleTime: 1000 * 30,
  });

  const enquiryStatusMutation = useMutation({
    mutationFn: (p: {
      enquiry_id: string;
      status: SaleEnquiryWithBuyer["status"];
    }) => enquiryStatusFn({ data: p }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["sale-enquiries", enquiriesFor],
      });
      toast.success("Enquiry status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["owner-sales"] });

  const statusMutation = useMutation({
    mutationFn: (p: { listing_id: string; status: SaleListingRow["status"] }) =>
      statusFn({ data: p }),
    onSuccess: () => {
      invalidate();
      toast.success("Listing status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = (sales ?? []) as SaleListingRow[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">For sale listing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isBlazeMember
              ? "List a business for sale. Included free with your Blaze membership — no listing fee required."
              : "List a business for sale. Publishing costs a one-time fee from your settings; after payment the listing goes to superadmin review."}
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1.5">
              <Plus className="w-4 h-4" /> List a business for sale
            </Button>
          </DialogTrigger>
          <SaleForm
            districts={districts}
            isBlaze={isBlazeMember}
            businesses={(myBusinesses ?? []).map((b) => ({
              id: b.id,
              name: b.name,
            }))}
            onSubmit={async (vals) => {
              const res = await createFn({ data: vals });
              invalidate();
              setCreateOpen(false);
              if (res.requiresPayment && res.paymentId && res.callbackToken) {
                localStorage.setItem(
                  "vibe.pending_payment.v1",
                  JSON.stringify({
                    paymentId: res.paymentId,
                    token: res.callbackToken,
                  }),
                );
                // Set the correct product price ID for Sale Listing in checkout
                const SALE_LISTING_PRICE_ID = "6af21bab7b51a9daf63e45f3";
                localStorage.setItem(
                  "vibe.checkout.selection.v1",
                  JSON.stringify({
                    items: [{ priceId: SALE_LISTING_PRICE_ID, quantity: 1 }],
                  }),
                );
                toast.success("Listing created — redirecting to payment.");
                setTimeout(() => {
                  window.location.href = "/checkout";
                }, 800);
              } else {
                // Blaze / unlimited — no payment needed. Clear any stale checkout selection.
                localStorage.removeItem("vibe.checkout.selection.v1");
                localStorage.removeItem("vibe.pending_payment.v1");
                toast.success("Listing created — pending review.");
              }
            }}
          />
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <DashboardEmptyState
          title="No listings yet"
          description="Create your first business-for-sale listing."
        />
      ) : (
        <div className="grid gap-4">
          {list.map((listing) => (
            <Card key={listing.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold truncate flex items-center gap-1.5">
                        {listing.is_confidential && (
                          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                        {listing.title}
                      </h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          SALE_STATUS_COLORS[listing.status] ??
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {SALE_STATUS_LABELS[listing.status] ?? listing.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {listing.industry} · {formatRs(listing.asking_price_rs)} ·{" "}
                      {listing.district_slug.replace(/-/g, " ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() =>
                        setEnquiriesFor(
                          enquiriesFor === listing.id ? null : listing.id,
                        )
                      }
                    >
                      <Users className="w-3.5 h-3.5" /> Enquiries
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditing(listing)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </DialogTrigger>
                      {editing?.id === listing.id && (
                        <SaleForm
                          districts={districts}
                          listing={editing}
                          onSubmit={async (vals) => {
                            await updateFn({
                              data: { listing_id: listing.id, ...vals },
                            });
                            invalidate();
                            setEditing(null);
                            toast.success("Listing updated.");
                          }}
                        />
                      )}
                    </Dialog>
                    {listing.status === "live" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          statusMutation.mutate({
                            listing_id: listing.id,
                            status: "under_offer",
                          })
                        }
                      >
                        Mark under offer
                      </Button>
                    )}
                    {(listing.status === "live" ||
                      listing.status === "under_offer") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          statusMutation.mutate({
                            listing_id: listing.id,
                            status: "sold",
                          })
                        }
                      >
                        Mark sold
                      </Button>
                    )}
                    {listing.status === "sold" && (
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          to={`/business-for-sale/${listing.slug}`}
                          target="_blank"
                        >
                          View
                        </Link>
                      </Button>
                    )}
                    {listing.status === "live" && (
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          to={`/business-for-sale/${listing.slug}`}
                          target="_blank"
                        >
                          View
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
                {listing.status === "pending_payment" && (
                  <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-500" />
                    Payment pending. Complete payment to submit for review.
                    <Button
                      size="sm"
                      className="ml-auto"
                      onClick={() => {
                        if (listing.payment_id) {
                          localStorage.setItem(
                            "vibe.pending_payment.v1",
                            JSON.stringify({
                              paymentId: listing.payment_id,
                              token: "",
                            }),
                          );
                          const SALE_LISTING_PRICE_ID =
                            "6af21bab7b51a9daf63e45f3";
                          localStorage.setItem(
                            "vibe.checkout.selection.v1",
                            JSON.stringify({
                              items: [
                                { priceId: SALE_LISTING_PRICE_ID, quantity: 1 },
                              ],
                            }),
                          );
                          window.location.href = "/checkout";
                        }
                      }}
                    >
                      Pay now
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Enquiries panel */}
      {enquiriesFor && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <Users className="w-4 h-4" /> Enquiries
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEnquiriesFor(null)}
              >
                Close
              </Button>
            </div>
            {(enquiries ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No enquiries yet.
              </p>
            ) : (
              <div className="space-y-3">
                {(enquiries as SaleEnquiryWithBuyer[]).map((e) => (
                  <div
                    key={e.id}
                    className="rounded-lg border p-3 flex items-start justify-between gap-3 flex-wrap"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium text-sm">
                        {e.buyer_name ?? "Buyer"}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-3">
                        {e.message}
                      </p>
                      {e.nda_accepted && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-500">
                          NDA accepted
                        </span>
                      )}
                    </div>
                    <Select
                      value={e.status}
                      onValueChange={(v) =>
                        enquiryStatusMutation.mutate({
                          enquiry_id: e.id,
                          status: v as SaleEnquiryWithBuyer["status"],
                        })
                      }
                    >
                      <SelectTrigger className="w-36 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(ENQUIRY_STATUS_LABELS).map((s) => (
                          <SelectItem key={s} value={s}>
                            {ENQUIRY_STATUS_LABELS[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ── Create / edit form ──────────────────────────────────────────

function SaleForm({
  districts,
  listing,
  isBlaze,
  businesses,
  onSubmit,
}: {
  districts: DistrictLite[];
  listing?: SaleListingRow;
  isBlaze?: boolean;
  businesses?: { id: string; name: string }[];
  onSubmit: (vals: Record<string, unknown>) => Promise<void>;
}) {
  const [title, setTitle] = useState(listing?.title ?? "");
  const [industry, setIndustry] = useState(listing?.industry ?? "");
  const [districtSlug, setDistrictSlug] = useState(
    listing?.district_slug ?? "",
  );
  const [askingPrice, setAskingPrice] = useState(
    listing?.asking_price_rs?.toString() ?? "",
  );
  const [revenue, setRevenue] = useState(
    listing?.annual_revenue_rs?.toString() ?? "",
  );
  const [profit, setProfit] = useState(
    listing?.annual_profit_rs?.toString() ?? "",
  );
  const [reason, setReason] = useState(listing?.reason_for_selling ?? "");
  const [description, setDescription] = useState(listing?.description ?? "");
  const [photos, setPhotos] = useState((listing?.photos ?? []).join("\n"));
  const [confidential, setConfidential] = useState(
    listing?.is_confidential ?? false,
  );
  const [contactEmail, setContactEmail] = useState(
    listing?.contact_email ?? "",
  );
  const [contactWhatsapp, setContactWhatsapp] = useState(
    listing?.contact_whatsapp ?? "",
  );
  const [saving, setSaving] = useState(false);

  return (
    <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {listing ? "Edit listing" : "List a business for sale"}
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div>
          <Label className="text-xs">Listing title *</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Popular restaurant in Curepipe"
          />
        </div>
        <div>
          <Label className="text-xs">Industry *</Label>
          <Input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. Food & Beverage"
          />
        </div>
        <div>
          <Label className="text-xs">District *</Label>
          <Select value={districtSlug} onValueChange={setDistrictSlug}>
            <SelectTrigger>
              <SelectValue placeholder="Select district" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((d) => (
                <SelectItem key={d.slug} value={d.slug}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Asking price (Rs) *</Label>
          <Input
            type="number"
            value={askingPrice}
            onChange={(e) => setAskingPrice(e.target.value)}
            placeholder="e.g. 1500000"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Annual revenue (Rs)</Label>
            <Input
              type="number"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs">Annual profit (Rs)</Label>
            <Input
              type="number"
              value={profit}
              onChange={(e) => setProfit(e.target.value)}
            />
          </div>
        </div>
        <div>
          <Label className="text-xs">Reason for selling</Label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
          />
        </div>
        <div>
          <Label className="text-xs">Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Describe the business, assets, lease, staff…"
          />
        </div>
        <div>
          <Label className="text-xs">Photo URLs (one per line)</Label>
          <Textarea
            value={photos}
            onChange={(e) => setPhotos(e.target.value)}
            rows={3}
            placeholder="https://…"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={confidential} onCheckedChange={setConfidential} />
          <span className="flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Confidential — hide business name
            and exact location until I approve an enquiry
          </span>
        </label>
        <div className="rounded-lg border border-border/60 p-3 space-y-3 bg-muted/20">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Contact information (shown to buyers)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Contact email</Label>
              <Input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="e.g. owner@business.com"
              />
            </div>
            <div>
              <Label className="text-xs">WhatsApp number</Label>
              <Input
                type="tel"
                value={contactWhatsapp}
                onChange={(e) => setContactWhatsapp(e.target.value)}
                placeholder="e.g. +230 5123 4567"
              />
            </div>
          </div>
        </div>
        <Button
          className="w-full"
          disabled={
            saving || !title || !industry || !districtSlug || !askingPrice
          }
          onClick={async () => {
            setSaving(true);
            try {
              await onSubmit({
                title,
                industry,
                district_slug: districtSlug,
                asking_price_rs: Number(askingPrice),
                annual_revenue_rs: revenue ? Number(revenue) : null,
                annual_profit_rs: profit ? Number(profit) : null,
                reason_for_selling: reason || undefined,
                description: description || undefined,
                photos: photos
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
                is_confidential: confidential,
                contact_email: contactEmail.trim() || null,
                contact_whatsapp: contactWhatsapp.trim() || null,
              });
            } finally {
              setSaving(false);
            }
          }}
        >
          {saving
            ? "Saving…"
            : listing
              ? "Save changes"
              : "Create & pay listing fee"}
        </Button>
      </div>
    </DialogContent>
  );
}
