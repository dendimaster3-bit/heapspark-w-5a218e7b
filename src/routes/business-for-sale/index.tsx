import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import {
  Search,
  MapPin,
  ShoppingBag,
  Lock,
  Bookmark,
  Plus,
} from "lucide-react";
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
import { getMyBusinesses } from "@/lib/directory.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { FormPopup, type FormPopupConfig } from "@/components/FormPopup";
import { getMyActivePlan, checkCanUseUser } from "@/lib/features.functions";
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
  const { session, user } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchSales = useServerFn(getPublicSales);
  const fetchOptions = useServerFn(getSaleFilterOptions);
  const saveFn = useServerFn(saveSaleListingFn);
  const unsaveFn = useServerFn(unsaveSaleListingFn);
  const fetchMyPlan = useServerFn(getMyActivePlan);
  const fetchCanUse = useServerFn(checkCanUseUser);
  const fetchBusinesses = useServerFn(getMyBusinesses);

  const [industry, setIndustry] = useState("");
  const [district, setDistrict] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [postConfig, setPostConfig] = useState<FormPopupConfig | null>(null);

  const { data: myPlanData } = useQuery({
    queryKey: ["my-active-plan-sale"],
    queryFn: () => fetchMyPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const { data: canPostSale } = useQuery({
    queryKey: ["can-use-sale-listings"],
    queryFn: () => fetchCanUse({ data: { feature: "sale_listings" } }),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const { data: myBusinesses } = useQuery({
    queryKey: ["my-businesses-sale"],
    queryFn: () => fetchBusinesses(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const approvedBusinesses = (myBusinesses ?? []).filter(
    (b) => b.status === "active" || b.status === "approved",
  );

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
    <div className="min-h-screen bg-[#0b0c0e] text-foreground py-10">
      <SEOHead
        title="Businesses for Sale in Mauritius | Heapspark"
        description="Buy an established Mauritian business, or list yours for free with a Spark membership."
        canonical="/business-for-sale"
      />
      <div className="container max-w-7xl px-4 md:px-6">
        {/* Header matching Image 1 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Businesses for sale
            </h1>
            <p className="text-sm md:text-base text-zinc-400 mt-2">
              Buy an established Mauritian business, or list yours for free with
              a Spark membership.
            </p>
          </div>
          <Button
            onClick={() => {
              if (!user) {
                setAuthOpen(true);
                return;
              }
              if (approvedBusinesses.length === 0) {
                toast.info(
                  "You need to list a business first before listing it for sale. List your business to get started.",
                );
                window.location.href = "/for-businesses";
                return;
              }
              const plan = myPlanData?.plan ?? "free";
              if (plan === "free") {
                toast.info(
                  "Posting is free with a Spark plan (Rs 500/year). List your business to get started.",
                );
                window.location.href = "/for-businesses";
                return;
              }
              if (!canPostSale) {
                toast.error(
                  "Your plan does not include business-for-sale postings.",
                );
                return;
              }
              setPostConfig({
                formType: "sale_post",
                title: "List your business for sale",
                description:
                  "Fill in the details below. Our team will review and publish your listing.",
                thankYouMessage:
                  "Thanks! We'll review your listing and publish it once approved.",
                fields: [
                  {
                    name: "title",
                    label: "Business name",
                    required: true,
                    placeholder: "e.g. Le Jardin Restaurant",
                  },
                  {
                    name: "industry",
                    label: "Industry",
                    required: true,
                    placeholder: "e.g. Food & Beverage",
                  },
                  {
                    name: "district_slug",
                    label: "District",
                    type: "select",
                    required: true,
                    options: [
                      { value: "pamplemousses", label: "Pamplemousses" },
                      {
                        value: "riviere-du-rempart",
                        label: "Rivière du Rempart",
                      },
                      { value: "flacq", label: "Flacq" },
                      { value: "moka", label: "Moka" },
                      { value: "plaines-wilhems", label: "Plaines Wilhems" },
                      { value: "savanne", label: "Savanne" },
                      { value: "grand-port", label: "Grand Port" },
                      { value: "black-river", label: "Black River" },
                      { value: "port-louis", label: "Port Louis" },
                    ],
                  },
                  {
                    name: "asking_price_rs",
                    label: "Asking price (Rs)",
                    type: "text",
                    required: true,
                    placeholder: "e.g. 2,500,000",
                  },
                  {
                    name: "annual_revenue_rs",
                    label: "Annual revenue (Rs)",
                    type: "text",
                    placeholder: "Optional",
                  },
                  {
                    name: "reason_for_selling",
                    label: "Reason for selling",
                    type: "textarea",
                    placeholder: "Optional",
                  },
                  {
                    name: "description",
                    label: "Description",
                    type: "textarea",
                    required: true,
                    placeholder: "Describe your business",
                  },
                  {
                    name: "contact_email",
                    label: "Contact email",
                    type: "email",
                    required: true,
                  },
                  {
                    name: "contact_whatsapp",
                    label: "WhatsApp number",
                    type: "tel",
                    placeholder: "+230 XXXX XXXX",
                  },
                ],
              });
              setPostOpen(true);
            }}
            className="bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold px-5 py-2.5 rounded-lg shrink-0 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" /> List my business
          </Button>
        </div>

        {/* Filters Card matching Image 1 */}
        <div className="bg-[#121418] border border-zinc-800/80 rounded-2xl p-4 sm:p-5 mb-8 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Industry
              </label>
              <Select
                value={industry}
                onValueChange={(v) => setIndustry(v === "all" ? "" : v)}
              >
                <SelectTrigger className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 h-11 rounded-xl">
                  <SelectValue placeholder="All industries" />
                </SelectTrigger>
                <SelectContent className="bg-[#121418] border-zinc-800 text-zinc-200">
                  <SelectItem value="all">All industries</SelectItem>
                  {(options?.industries ?? []).map((i) => (
                    <SelectItem key={i} value={i}>
                      {i}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                District
              </label>
              <Select
                value={district}
                onValueChange={(v) => setDistrict(v === "all" ? "" : v)}
              >
                <SelectTrigger className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 h-11 rounded-xl">
                  <SelectValue placeholder="All 9 districts" />
                </SelectTrigger>
                <SelectContent className="bg-[#121418] border-zinc-800 text-zinc-200">
                  <SelectItem value="all">All 9 districts</SelectItem>
                  {(options?.districts ?? []).map((d) => (
                    <SelectItem key={d.slug} value={d.slug}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Max price (Rs)
              </label>
              <Select
                value={priceMax}
                onValueChange={(v) => setPriceMax(v === "any" ? "" : v)}
              >
                <SelectTrigger className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 h-11 rounded-xl">
                  <SelectValue placeholder="Any price" />
                </SelectTrigger>
                <SelectContent className="bg-[#121418] border-zinc-800 text-zinc-200">
                  <SelectItem value="any">Any price</SelectItem>
                  <SelectItem value="1000000">Up to Rs 1,000,000</SelectItem>
                  <SelectItem value="2500000">Up to Rs 2,500,000</SelectItem>
                  <SelectItem value="5000000">Up to Rs 5,000,000</SelectItem>
                  <SelectItem value="10000000">Up to Rs 10,000,000</SelectItem>
                  <SelectItem value="20000000">Up to Rs 20,000,000</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 rounded-full border-2 border-[#fc6602] border-t-transparent animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <div className="bg-[#121418] border border-zinc-800 rounded-2xl p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-white">
              No businesses for sale
            </h2>
            <p className="text-zinc-400">
              No listings match your filters yet. Check back soon or list your
              business.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((listing) => (
              <div
                key={listing.id}
                className="bg-[#121418] border border-zinc-800/90 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all shadow-sm"
              >
                <div>
                  {/* Badges row matching Image 1 */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    <span className="text-[11px] font-medium bg-zinc-800/80 text-zinc-300 px-2.5 py-0.5 rounded-full">
                      {listing.industry || "General"}
                    </span>
                    {listing.is_confidential && (
                      <span className="text-[11px] font-medium bg-zinc-800/80 text-zinc-300 px-2.5 py-0.5 rounded-full">
                        Confidential
                      </span>
                    )}
                    {listing.status === "under_offer" && (
                      <span className="text-[11px] font-medium bg-amber-950/60 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                        Under offer
                      </span>
                    )}
                  </div>

                  {/* Title & District */}
                  <Link
                    to={`/business-for-sale/${listing.slug}`}
                    className="block font-bold text-base text-white hover:text-[#fc6602] transition-colors line-clamp-2 min-h-[48px]"
                  >
                    {listing.display_title}
                  </Link>

                  <p className="text-xs text-zinc-400 mt-1 mb-4">
                    {listing.display_district
                      ? listing.display_district.replace(/-/g, " ")
                      : "Mauritius"}
                  </p>

                  {/* Financial stats box */}
                  <div className="grid grid-cols-2 gap-2 bg-[#0b0c0e] border border-zinc-800/70 rounded-xl p-3 mb-5">
                    <div>
                      <span className="block text-[11px] text-zinc-400">
                        Asking
                      </span>
                      <span className="block text-sm font-bold text-[#fc6602] mt-0.5">
                        {formatRs(listing.asking_price_rs)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-zinc-400">
                        Revenue / yr
                      </span>
                      <span className="block text-sm font-bold text-zinc-100 mt-0.5 truncate">
                        {listing.annual_revenue_rs != null
                          ? formatRs(listing.annual_revenue_rs)
                          : "Undisclosed"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action buttons */}
                <div className="flex items-center gap-2 pt-2">
                  <Link
                    to={`/business-for-sale/${listing.slug}`}
                    className="flex-1 bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold text-xs py-2.5 px-3 rounded-lg text-center transition-colors"
                  >
                    Enquire
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => saveMutation.mutate(listing.id)}
                    className="border-zinc-800 bg-[#121418] hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs h-9 px-3 rounded-lg transition-colors"
                  >
                    Save
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
        {postConfig && (
          <FormPopup
            open={postOpen}
            onOpenChange={setPostOpen}
            config={postConfig}
          />
        )}
      </div>
    </div>
  );
}

export default ForSalePage;
