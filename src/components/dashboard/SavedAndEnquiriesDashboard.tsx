import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Bookmark, MapPin, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getMyEnquiries,
  getSavedSales,
  unsaveSaleListingFn,
  type PublicSaleListing,
  type SaleEnquiryWithListing,
} from "@/lib/sale.functions";
import {
  formatRs,
  timeAgo,
  SALE_STATUS_LABELS,
  SALE_STATUS_COLORS,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_STATUS_COLORS,
} from "@/lib/sale.shared";
import { toast } from "sonner";

export function SavedAndEnquiriesDashboard() {
  const queryClient = useQueryClient();
  const fetchEnquiries = useServerFn(getMyEnquiries);
  const fetchSaved = useServerFn(getSavedSales);
  const unsaveFn = useServerFn(unsaveSaleListingFn);
  const [tab, setTab] = useState<"enquiries" | "saved">("enquiries");

  const { data: enquiries, isLoading: enqLoading } = useQuery({
    queryKey: ["my-enquiries"],
    queryFn: () => fetchEnquiries(),
    staleTime: 1000 * 30,
  });

  const { data: saved, isLoading: savedLoading } = useQuery({
    queryKey: ["saved-sales"],
    queryFn: () => fetchSaved(),
    staleTime: 1000 * 30,
  });

  const unsaveMutation = useMutation({
    mutationFn: (listingId: string) =>
      unsaveFn({ data: { listing_id: listingId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-sales"] });
      toast.success("Removed from saved.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const enquiryList = (enquiries ?? []) as SaleEnquiryWithListing[];
  const savedList = (saved ?? []) as PublicSaleListing[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Saved & enquiries</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Businesses for sale you've saved or enquired about.
        </p>
      </div>

      <div className="inline-flex rounded-xl border bg-muted p-1">
        <button
          onClick={() => setTab("enquiries")}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            tab === "enquiries"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Enquiries
        </button>
        <button
          onClick={() => setTab("saved")}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            tab === "saved"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Saved
        </button>
      </div>

      {tab === "enquiries" ? (
        enqLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : enquiryList.length === 0 ? (
          <DashboardEmptyState
            title="No enquiries yet"
            description="When you enquire on a business for sale, it'll show here with its status."
            ctaLabel="Browse listings"
            ctaTo="/business-for-sale"
          />
        ) : (
          <div className="grid gap-4">
            {enquiryList.map((e) => (
              <Card key={e.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {e.listing_is_confidential && (
                          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                        <Link
                          to={`/business-for-sale/${e.listing_slug}`}
                          className="font-semibold hover:text-primary truncate"
                        >
                          {e.listing_title}
                        </Link>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            ENQUIRY_STATUS_COLORS[e.status] ??
                            "bg-muted text-muted-foreground"
                          }`}
                        >
                          {ENQUIRY_STATUS_LABELS[e.status] ?? e.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {e.listing_industry} ·{" "}
                        {e.listing_district.replace(/-/g, " ")} ·{" "}
                        {formatRs(e.listing_asking_price)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {e.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {timeAgo(e.created_at)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : savedLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : savedList.length === 0 ? (
        <DashboardEmptyState
          title="No saved listings"
          description="Save businesses for sale to find them quickly here later."
          ctaLabel="Browse listings"
          ctaTo="/business-for-sale"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {savedList.map((listing) => (
            <Card key={listing.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Link
                    to={`/business-for-sale/${listing.slug}`}
                    className="font-semibold hover:text-primary flex items-center gap-1.5 truncate"
                  >
                    {listing.is_confidential && (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    )}
                    {listing.display_title}
                  </Link>
                  <span
                    className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
                      SALE_STATUS_COLORS[listing.status] ??
                      "bg-muted text-muted-foreground"
                    }`}
                  >
                    {SALE_STATUS_LABELS[listing.status] ?? listing.status}
                  </span>
                </div>
                <p className="text-2xl font-bold text-primary mb-2">
                  {formatRs(listing.asking_price_rs)}
                </p>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />{" "}
                    {listing.display_district.replace(/-/g, " ")}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => unsaveMutation.mutate(listing.id)}
                  >
                    <Bookmark className="w-3.5 h-3.5 mr-1" /> Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
