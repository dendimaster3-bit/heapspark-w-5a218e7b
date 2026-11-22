import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useParams, Link } from "@/lib/router-compat";
import {
  MapPin,
  ArrowLeft,
  Lock,
  Building2,
  Bookmark,
  CheckCircle2,
} from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getSaleBySlug,
  createSaleEnquiryFn,
  saveSaleListingFn,
  unsaveSaleListingFn,
  type PublicSaleListing,
} from "@/lib/sale.functions";
import {
  formatRs,
  SALE_STATUS_COLORS,
  SALE_STATUS_LABELS,
} from "@/lib/sale.shared";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/business-for-sale/$saleSlug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ["sale", params.saleSlug],
      queryFn: () =>
        getSaleBySlug({
          data: { slug: params.saleSlug, viewer_id: undefined },
        }),
      staleTime: 1000 * 60,
    });
    if (!data) throw notFound();
  },
  component: SaleDetailPage,
});

function SaleDetailPage() {
  const { saleSlug } = useParams();
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchSale = useServerFn(getSaleBySlug);
  const enquireFn = useServerFn(createSaleEnquiryFn);
  const saveFn = useServerFn(saveSaleListingFn);
  const unsaveFn = useServerFn(unsaveSaleListingFn);

  const [enquireOpen, setEnquireOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [ndaAccepted, setNdaAccepted] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: sale, isLoading } = useQuery({
    queryKey: ["sale", saleSlug],
    queryFn: () =>
      fetchSale({
        data: { slug: saleSlug!, viewer_id: session?.user?.id },
      }),
    enabled: !!saleSlug,
    staleTime: 1000 * 60,
  });

  const enquireMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error("Please sign in to enquire.");
      if (!sale) throw new Error("Listing not found.");
      if (sale.is_confidential && !ndaAccepted) {
        throw new Error("Please accept the NDA to continue.");
      }
      return enquireFn({
        data: {
          listing_id: sale.id,
          message,
          nda_accepted: ndaAccepted,
        },
      });
    },
    onSuccess: () => {
      toast.success("Enquiry sent! The seller will be in touch.");
      setEnquireOpen(false);
      setMessage("");
      setNdaAccepted(false);
      queryClient.invalidateQueries({ queryKey: ["sale", saleSlug] });
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) {
        setEnquireOpen(false);
        setAuthOpen(true);
      } else toast.error(e.message);
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error("Please sign in to save listings.");
      if (!sale) throw new Error("Listing not found.");
      if (saved) return unsaveFn({ data: { listing_id: sale.id } });
      return saveFn({ data: { listing_id: sale.id } });
    },
    onSuccess: () => {
      setSaved((s) => !s);
      queryClient.invalidateQueries({ queryKey: ["saved-sales"] });
      toast.success(saved ? "Removed from saved." : "Listing saved.");
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
    },
  });

  if (isLoading) {
    return (
      <div className="container py-24 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const listing = sale as PublicSaleListing | null | undefined;

  if (!listing) {
    return (
      <div className="container py-24 text-center">
        <SEOHead
          title="Listing not found | Heapspark"
          description="This business for sale could not be found."
          noIndex
        />
        <h1 className="text-2xl font-bold mb-4">Listing not found</h1>
        <p className="text-muted-foreground mb-6">
          This listing may have been removed or sold.
        </p>
        <Button asChild>
          <Link to="/business-for-sale">Browse all listings</Link>
        </Button>
      </div>
    );
  }

  const canEnquire = ["live", "under_offer"].includes(listing.status);

  return (
    <div className="container py-10 max-w-4xl">
      <SEOHead
        title={`${listing.display_title} for Sale | Heapspark`}
        description={`Business for sale in ${listing.display_district.replace(/-/g, " ")} — ${formatRs(listing.asking_price_rs)}.`}
        canonical={`/business-for-sale/${listing.slug}`}
      />
      <Link
        to="/business-for-sale"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to listings
      </Link>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold flex items-center gap-2">
                {listing.is_confidential && (
                  <Lock className="w-5 h-5 text-muted-foreground" />
                )}
                {listing.display_title}
              </h1>
              <p className="text-muted-foreground mt-1">{listing.industry}</p>
            </div>
            <span
              className={`shrink-0 text-xs px-2 py-1 rounded-full ${
                SALE_STATUS_COLORS[listing.status] ??
                "bg-muted text-muted-foreground"
              }`}
            >
              {SALE_STATUS_LABELS[listing.status] ?? listing.status}
            </span>
          </div>
          <div className="text-3xl font-bold text-primary mt-4">
            {formatRs(listing.asking_price_rs)}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />{" "}
              {listing.display_district.replace(/-/g, " ")}
            </span>
            {listing.annual_revenue_rs != null && (
              <span>Annual revenue: {formatRs(listing.annual_revenue_rs)}</span>
            )}
            {listing.annual_profit_rs != null && (
              <span>Annual profit: {formatRs(listing.annual_profit_rs)}</span>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {listing.photos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {listing.photos.slice(0, 6).map((p, i) => (
                <img
                  key={i}
                  src={p}
                  alt={`${listing.display_title} photo ${i + 1}`}
                  className="w-full h-32 object-cover rounded-lg bg-muted"
                  loading="lazy"
                />
              ))}
            </div>
          )}
          <section>
            <h2 className="text-xl font-semibold mb-3">About this business</h2>
            {listing.description ? (
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {listing.description}
              </p>
            ) : listing.is_confidential && !listing.revealed ? (
              <p className="text-muted-foreground italic">
                Full details are confidential. Enquire (and accept the NDA) to
                have the seller reveal the business name, exact location and
                description.
              </p>
            ) : (
              <p className="text-muted-foreground">No description provided.</p>
            )}
          </section>
          {listing.reason_for_selling && (
            <section>
              <h2 className="text-xl font-semibold mb-3">Reason for selling</h2>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {listing.reason_for_selling}
              </p>
            </section>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-3">
              <h3 className="font-semibold">Interested?</h3>
              {canEnquire ? (
                <>
                  <Button
                    className="w-full"
                    onClick={() => {
                      if (!session) setAuthOpen(true);
                      else setEnquireOpen(true);
                    }}
                  >
                    Enquire about this business
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-1.5"
                    onClick={() => {
                      if (!session) setAuthOpen(true);
                      else saveMutation.mutate();
                    }}
                  >
                    <Bookmark className="w-4 h-4" />
                    {saved ? "Saved" : "Save listing"}
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This listing is no longer accepting enquiries.
                </p>
              )}
            </CardContent>
          </Card>
          {(listing.contact_email || listing.contact_whatsapp) && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">Contact information</h3>
                <div className="space-y-2 text-sm">
                  {listing.contact_email && (
                    <a
                      href={`mailto:${listing.contact_email}`}
                      className="flex items-center gap-2 text-primary hover:underline"
                    >
                      <span className="text-muted-foreground">Email:</span>
                      {listing.contact_email}
                    </a>
                  )}
                  {listing.contact_whatsapp && (
                    <a
                      href={`https://wa.me/${listing.contact_whatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-emerald-600 hover:underline"
                    >
                      <span className="text-muted-foreground">WhatsApp:</span>
                      {listing.contact_whatsapp}
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          {listing.business_id && (
            <Button asChild variant="outline" className="w-full">
              <Link to={`/business/${listing.slug}`}>
                <Building2 className="w-4 h-4 mr-2" /> View Heapspark profile
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Enquiry dialog */}
      <Dialog open={enquireOpen} onOpenChange={setEnquireOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Enquire about this business</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {listing.is_confidential && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
                This is a confidential listing. Accept the NDA so the seller can
                reveal the business name and exact location.
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Your message to the seller *
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Introduce yourself and your interest…"
                rows={5}
                maxLength={3000}
              />
            </div>
            {listing.is_confidential && (
              <label className="flex items-start gap-2 text-sm">
                <Checkbox
                  checked={ndaAccepted}
                  onCheckedChange={(v) => setNdaAccepted(v === true)}
                />
                <span className="text-muted-foreground">
                  I accept the NDA and agree to keep all disclosed details
                  confidential.
                </span>
              </label>
            )}
            <Button
              className="w-full"
              disabled={
                enquireMutation.isPending ||
                message.trim().length < 10 ||
                (listing.is_confidential && !ndaAccepted)
              }
              onClick={() => enquireMutation.mutate()}
            >
              {enquireMutation.isPending ? "Sending…" : "Send enquiry"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}

export default SaleDetailPage;
