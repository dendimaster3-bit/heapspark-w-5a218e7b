import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { ShoppingBag, Lock, Eye } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { AdminSubmissionsView } from "@/components/dashboard/AdminSubmissionsView";
import {
  getPublicSales,
  setSaleListingStatusFn,
  type PublicSaleListing,
} from "@/lib/sale.functions";
import {
  formatRs,
  SALE_STATUS_LABELS,
  SALE_STATUS_COLORS,
} from "@/lib/sale.shared";
import { toast } from "sonner";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-for-sale",
)({
  head: () => ({
    meta: [
      { title: "For Sale (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content:
          "Moderate businesses-for-sale listings and enquiries across Heapspark.",
      },
    ],
  }),
  component: AdminForSaleRoute,
});

function AdminForSaleRoute() {
  const queryClient = useQueryClient();
  const fetchSales = useServerFn(getPublicSales);
  const statusFn = useServerFn(setSaleListingStatusFn);

  const { data: sales, isLoading } = useQuery({
    queryKey: ["admin-public-sales"],
    queryFn: () => fetchSales({ data: {} }),
    staleTime: 1000 * 30,
  });

  const approveMutation = useMutation({
    mutationFn: (p: {
      listing_id: string;
      status: PublicSaleListing["status"];
    }) => statusFn({ data: p }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-public-sales"] });
      queryClient.invalidateQueries({ queryKey: ["public-sales"] });
      toast.success("Listing status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = (sales ?? []) as PublicSaleListing[];

  return (
    <div className="space-y-6">
      <SEOHead
        title="For Sale (Admin) | Heapspark Dashboard"
        description="Moderate businesses-for-sale listings and enquiries across Heapspark."
        noIndex
      />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-primary" /> For sale
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          New sale-post submissions awaiting your go-live decision, live
          listings, and buyer enquiries (exportable for the seller).
        </p>
      </div>

      {/* New sale_post submissions — admin decides to go live */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">New submissions</h2>
        <p className="text-sm text-muted-foreground -mt-2">
          Businesses posted via the pop-up form. Approve to publish (go live),
          reject to keep it off the site.
        </p>
        <AdminSubmissionsView
          types={["sale_post", "sale_enquiry"]}
          exportName="for-sale-submissions"
        />
      </section>

      {/* Live listings moderation */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Live listings</h2>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <DashboardEmptyState
            title="No live listings"
            description="Live businesses-for-sale listings will appear here for moderation."
          />
        ) : (
          <div className="grid gap-4">
            {list.map((listing) => (
              <Card key={listing.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {listing.is_confidential && (
                          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                        <h3 className="font-semibold truncate">
                          {listing.display_title}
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
                        {listing.industry} · {formatRs(listing.asking_price_rs)}{" "}
                        · {listing.display_district.replace(/-/g, " ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          to={`/business-for-sale/${listing.slug}`}
                          target="_blank"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </Link>
                      </Button>
                      <Select
                        value={listing.status}
                        onValueChange={(v) =>
                          approveMutation.mutate({
                            listing_id: listing.id,
                            status: v as PublicSaleListing["status"],
                          })
                        }
                      >
                        <SelectTrigger className="w-40 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(SALE_STATUS_LABELS).map((s) => (
                            <SelectItem key={s} value={s}>
                              {SALE_STATUS_LABELS[s]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
