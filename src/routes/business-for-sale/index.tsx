import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Search, MapPin, ShoppingBag, Lock, Bookmark } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getPublicSales,
  getSaleFilterOptions,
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

export const Route = createFileRoute("/business-for-sale/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["sale-filter-options"],
      queryFn: () => getSaleFilterOptions(),
      staleTime: 1000 * 60 * 10,
    });
    await context.queryClient.ensureQueryData({
      queryKey: ["public-sales", {}],
      queryFn: () => getPublicSales({ data: {} }),
      staleTime: 1000 * 60,
    });
  },
  head: () => ({
    meta: [
      { title: "Businesses for Sale in Mauritius | Heapspark" },
      {
        name: "description",
        content:
          "Buy and sell businesses across Mauritius. Browse listings by industry, district and price.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ForSalePage,
});

function ForSalePage() {
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchSales = useServerFn(getPublicSales);
  const fetchOptions = useServerFn(getSaleFilterOptions);
  const saveFn = useServerFn(saveSaleListingFn);
  const unsaveFn = useServerFn(unsaveSaleListingFn);

  const [industry, setIndustry] = useState("");
  const [district, setDistrict] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [authOpen, setAuthOpen] = useState(false);

  const { data: options } = useQuery({
    queryKey: ["sale-filter-options"],
    queryFn: () => fetchOptions(),
    staleTime: 1000 * 60 * 10,
  });

  const filterParams = useMemo(
    () => ({
      industry: industry || undefined,
      district_slug: district || undefined,
      price_min: priceMin ? Number(priceMin) : undefined,
      price_max: priceMax ? Number(priceMax) : undefined,
    }),
    [industry, district, priceMin, priceMax],
  );

  const { data: sales, isLoading } = useQuery({
    queryKey: ["public-sales", filterParams],
    queryFn: () => fetchSales({ data: filterParams }),
    staleTime: 1000 * 60,
  });

  const saveMutation = useMutation({
    mutationFn: async (listingId: string) => {
      if (!session) throw new Error("Please sign in to save listings.");
      return saveFn({ data: { listing_id: listingId } });
    },
    onSuccess: (_d, listingId) => {
      toast.success("Listing saved.");
      queryClient.invalidateQueries({ queryKey: ["saved-sales"] });
      queryClient.invalidateQueries({ queryKey: ["sale-saved", listingId] });
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
    },
  });

  const list = (sales ?? []) as PublicSaleListing[];

  return (
    <div className="container py-10">
      <SEOHead
        title="Businesses for Sale in Mauritius | Heapspark"
        description="Buy and sell businesses across Mauritius. Browse listings by industry, district and price."
        canonical="/business-for-sale"
      />
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ShoppingBag className="w-7 h-7 text-primary" /> Businesses for Sale
        </h1>
        <p className="text-muted-foreground mt-2">
          Buy or sell a business across Mauritius.
        </p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger>
                <SelectValue placeholder="Industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All industries</SelectItem>
                {(options?.industries ?? []).map((i) => (
                  <SelectItem key={i} value={i}>
                    {i}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger>
                <SelectValue placeholder="District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                {(options?.districts ?? []).map((d) => (
                  <SelectItem key={d.slug} value={d.slug}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              placeholder="Min price Rs"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Max price Rs"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              No businesses for sale
            </h2>
            <p className="text-muted-foreground">
              No listings match your filters yet. Check back soon.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((listing) => (
            <Link
              key={listing.id}
              to={`/business-for-sale/${listing.slug}`}
              className="block"
            >
              <Card className="hover:border-primary/50 transition-colors h-full">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate flex items-center gap-1.5">
                        {listing.is_confidential && (
                          <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        )}
                        {listing.display_title}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {listing.industry}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
                        SALE_STATUS_COLORS[listing.status] ??
                        "bg-muted text-muted-foreground"
                      }`}
                    >
                      {SALE_STATUS_LABELS[listing.status] ?? listing.status}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-primary mb-2">
                    {formatRs(listing.asking_price_rs)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-auto">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />{" "}
                      {listing.display_district.replace(/-/g, " ")}
                    </span>
                    {listing.annual_revenue_rs != null && (
                      <span>Revenue {formatRs(listing.annual_revenue_rs)}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}

export default ForSalePage;
