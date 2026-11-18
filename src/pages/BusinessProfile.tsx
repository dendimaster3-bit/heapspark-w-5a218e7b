import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useParams, Link, useLocation } from "@/lib/router-compat";
import {
  Phone,
  MessageCircle,
  Globe,
  MapPin,
  Mail,
  Clock,
  Star,
  Navigation,
  Zap,
  Flag,
  Rocket,
  CheckCircle2,
} from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/directory/BusinessCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBusinessBySlug, type BusinessRow } from "@/lib/directory.functions";
import {
  getCategory,
  getDistrict,
  localityName,
  buildWhatsAppUrl,
  buildTelUrl,
  mapBusinessRow,
} from "@/data/directory";
import { PREMIUM_CATEGORY_SPOTS } from "@/data/advertising";
import { BusinessGallery } from "@/components/directory/BusinessGallery";
import { BusinessReviews } from "@/components/directory/BusinessReviews";
import { BusinessFeedbackTabs } from "@/components/directory/BusinessFeedbackTabs";
import { submitClaim } from "@/lib/phase2c.functions";
import { getBusinessLaunches } from "@/lib/launch.functions";
import { adminSetBusinessStatus } from "@/lib/admin.functions";
import { getMyProfile } from "@/lib/profiles.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { toast } from "sonner";

export default function BusinessProfile() {
  const { businessSlug } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(
    typeof location.search === "string"
      ? location.search.replace(/^\?/, "")
      : "",
  );
  const autoOpenReview = searchParams.get("review") === "1";
  const reviewSource = (
    searchParams.get("src") === "nfc"
      ? "nfc"
      : searchParams.get("src") === "widget"
        ? "widget"
        : "profile"
  ) as "profile" | "widget" | "nfc";
  const fetchBusiness = useServerFn(getBusinessBySlug);
  const submitClaimFn = useServerFn(submitClaim);
  const fetchProfile = useServerFn(getMyProfile);
  const approveFn = useServerFn(adminSetBusinessStatus);
  const queryClient = useQueryClient();
  const { session, user } = useAuthSession();

  const isPreview =
    searchParams.get("preview") === "1" ||
    searchParams.get("preview") === "true";

  const { data: row, isLoading } = useQuery({
    queryKey: ["business", businessSlug, isPreview],
    queryFn: () =>
      fetchBusiness({ data: { slug: businessSlug!, preview: isPreview } }),
    enabled: !!businessSlug,
    staleTime: isPreview ? 0 : 1000 * 60 * 5,
  });

  const fetchLaunches = useServerFn(getBusinessLaunches);
  const { data: businessLaunches } = useQuery({
    queryKey: ["business-launches", row?.id],
    queryFn: () => fetchLaunches({ data: { business_id: row!.id } }),
    enabled: !!row?.id,
    staleTime: 1000 * 60,
  });

  const claimMutation = useMutation({
    mutationFn: (businessId: string) =>
      submitClaimFn({ data: { business_id: businessId } }),
    onSuccess: () => {
      toast.success("Claim submitted! An admin will review your request.");
      queryClient.invalidateQueries({ queryKey: ["business", businessSlug] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const { data: myProfile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => fetchProfile(),
    enabled: !!session,
    staleTime: 1000 * 60 * 2,
  });
  const isSuperadminUser = myProfile?.role === "superadmin";

  const approveMutation = useMutation({
    mutationFn: (newStatus: string) =>
      approveFn({ data: { business_id: row!.id, status: newStatus } }),
    onSuccess: (_, newStatus) => {
      toast.success(
        newStatus === "active"
          ? "Business approved and now live in the directory!"
          : "Business rejected.",
      );
      queryClient.invalidateQueries({
        queryKey: ["business", businessSlug, isPreview],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["active-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["active-business-count"] });
      queryClient.invalidateQueries({ queryKey: ["featured-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-data"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="container py-24 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const business = row ? mapBusinessRow(row as BusinessRow) : undefined;

  if (!business) {
    return (
      <div className="container py-24 text-center">
        <SEOHead
          title="Business not Found"
          description="This business profile could not be found."
          noIndex
        />
        <h1 className="text-2xl font-bold mb-4">Business not found</h1>
        <p className="text-muted-foreground mb-6">
          This profile may have been removed or is not yet active.
        </p>
        <Button asChild>
          <Link to="/directory">Browse Directory</Link>
        </Button>
      </div>
    );
  }

  const category = getCategory(business.category);
  const district = getDistrict(business.district);
  const locName = localityName(business.district, business.locality);
  const seoTitle = `${business.name} in ${locName} | Heapspark Mauritius`;
  const seoDesc = `Discover ${business.name} in ${locName}, ${district?.name}. View services, contact details, opening hours and directions on Heapspark.`;

  const telUrl = buildTelUrl(business.phone);
  const waUrl = buildWhatsAppUrl(business.whatsapp || business.phone);

  const galleryImages = [
    ...(business.gallery || []),
    ...(business.cover && !business.gallery?.includes(business.cover)
      ? [business.cover]
      : []),
  ];

  return (
    <div className="container py-12">
      <SEOHead
        title={seoTitle}
        description={seoDesc}
        canonical={`/business/${business.slug}`}
        ogImage={business.cover || business.logo}
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: business.name,
          description: business.description,
          image: business.cover || business.logo,
          url: `https://heapspark.com/business/${business.slug}`,
          telephone: business.phone,
          email: business.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: business.address,
            addressLocality: locName,
            addressRegion: district?.name,
            addressCountry: "MU",
          },
          ...(business.rating
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: business.rating,
                  reviewCount: business.reviewCount || 0,
                },
              }
            : {}),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Directory", to: "/directory" },
          {
            label: category?.name || "Category",
            to: `/category/${business.category}`,
          },
          { label: business.name },
        ]}
      />

      {isPreview && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="font-semibold">Preview mode</p>
              <p className="text-sm text-muted-foreground">
                Status:{" "}
                <span className="capitalize font-medium">
                  {row?.status ?? "unknown"}
                </span>{" "}
                — this is how the listing will appear once approved.
              </p>
            </div>
          </div>
          {isSuperadminUser && row?.status === "pending" && (
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={approveMutation.isPending}
                onClick={() => approveMutation.mutate("active")}
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                disabled={approveMutation.isPending}
                onClick={() => approveMutation.mutate("rejected")}
              >
                Reject
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Cover */}
      {business.cover && (
        <div className="aspect-[21/9] rounded-2xl overflow-hidden bg-muted mb-6">
          <img
            src={business.cover}
            alt={`${business.name} cover`}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-start gap-4">
            {business.logo ? (
              <img
                src={business.logo}
                alt={`${business.name} logo`}
                className="w-16 h-16 rounded-xl object-cover bg-muted"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl">
                {business.name.charAt(0)}
              </div>
            )}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold">{business.name}</h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-950/60 text-orange-400 border border-orange-500/20">
                  Heapspark member
                </span>
              </div>
              <p className="text-muted-foreground mt-0.5">
                {category?.name}
                {business.locality ? ` · ${business.locality}` : ""}
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" /> {locName}, {district?.name}
              </p>
              {business.rating != null && business.reviewCount ? (
                <div className="flex items-center gap-1 mt-1 text-sm font-semibold">
                  <Star className="w-4 h-4 fill-primary text-primary" />{" "}
                  {business.rating}
                  <span className="text-muted-foreground font-normal">
                    ({business.reviewCount}{" "}
                    {business.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4" /> New on Heapspark · be the first
                  to review
                </div>
              )}
              {businessLaunches && businessLaunches.length > 0 && (
                <Link
                  to={`/launchpad/${businessLaunches[0].slug}`}
                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold rounded-full bg-primary/10 text-primary px-3 py-1 hover:bg-primary/20 transition-colors w-fit"
                >
                  <Rocket className="w-3.5 h-3.5" /> Launched on Heapspark
                </Link>
              )}
            </div>
          </div>

          {/* Claim banner for unclaimed businesses */}
          {row &&
            !(row as BusinessRow & { is_claimed?: boolean }).is_claimed && (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <div className="flex items-center gap-2">
                  <Flag className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="font-semibold">Own this business? Claim it</p>
                    <p className="text-sm text-muted-foreground">
                      Verify ownership to manage this profile, reply to reviews
                      and more.
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    if (!session) {
                      toast.message("Please sign in to claim this business.");
                      return;
                    }
                    claimMutation.mutate(row.id);
                  }}
                  disabled={claimMutation.isPending}
                >
                  {claimMutation.isPending
                    ? "Submitting…"
                    : "Claim this business"}
                </Button>
              </div>
            )}

          {business.description && (
            <section>
              <h2 className="text-xl font-semibold mb-2">About</h2>
              <p className="text-muted-foreground leading-relaxed">
                {business.description}
              </p>
            </section>
          )}

          {business.services && business.services.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">Services</h2>
              <ul className="grid sm:grid-cols-2 gap-2">
                {business.services.map((s) => (
                  <li
                    key={s}
                    className="text-sm text-muted-foreground flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> {s}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {business.products && business.products.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">Products</h2>
              <ul className="grid sm:grid-cols-2 gap-2">
                {business.products.map((p) => (
                  <li
                    key={p}
                    className="text-sm text-muted-foreground flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> {p}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Client Work & Gallery */}
          {galleryImages.length > 0 && (
            <BusinessGallery
              businessName={business.name}
              images={galleryImages}
            />
          )}

          {/* Reviews Section */}
          <BusinessReviews
            businessId={row!.id}
            businessName={business.name}
            businessSlug={business.slug}
            autoOpenReview={autoOpenReview}
            reviewSource={reviewSource}
          />

          {business.promoOffer && (
            <section className="bg-primary/10 border border-primary/20 rounded-xl p-5">
              <h2 className="font-semibold mb-1">Special Offer</h2>
              <p className="text-sm">{business.promoOffer}</p>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-3">
              <h2 className="font-semibold">Contact & Visit</h2>
              {business.address && (
                <p className="text-sm text-muted-foreground flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />{" "}
                  {business.address}
                </p>
              )}
              {telUrl && (
                <a
                  href={telUrl}
                  className="text-sm flex items-center gap-2 hover:text-primary"
                >
                  <Phone className="w-4 h-4" /> {business.phone}
                </a>
              )}
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm flex items-center gap-2 hover:text-primary"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />{" "}
                  WhatsApp
                </a>
              )}
              {business.email && (
                <a
                  href={`mailto:${business.email}`}
                  className="text-sm flex items-center gap-2 hover:text-primary break-all"
                >
                  <Mail className="w-4 h-4" /> {business.email}
                </a>
              )}
              {business.website && (
                <a
                  href={business.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm flex items-center gap-2 hover:text-primary break-all"
                >
                  <Globe className="w-4 h-4" /> Visit Website
                </a>
              )}

              <div className="flex flex-col gap-2 pt-2">
                {telUrl && (
                  <Button asChild className="w-full">
                    <a href={telUrl}>
                      <Phone className="w-4 h-4 mr-2" /> Call
                    </a>
                  </Button>
                )}
                {waUrl && (
                  <Button variant="outline" asChild className="w-full">
                    <a href={waUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="w-4 h-4 mr-2 text-emerald-600" />{" "}
                      WhatsApp
                    </a>
                  </Button>
                )}
                {business.googleMapsUrl && (
                  <Button variant="outline" asChild className="w-full">
                    <a
                      href={business.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation className="w-4 h-4 mr-2" /> Get Directions
                    </a>
                  </Button>
                )}
                {business.website && (
                  <Button variant="outline" asChild className="w-full">
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Globe className="w-4 h-4 mr-2" /> Website
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Premium Category Spot: between contact and opening hours */}
          {(() => {
            const sponsored = PREMIUM_CATEGORY_SPOTS[business.category];
            if (sponsored) {
              return (
                <div className="rounded-2xl p-4 bg-zinc-900 border border-zinc-700 shadow-md text-white">
                  <div className="flex items-center justify-between gap-1.5 text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="flex items-center gap-1.5 text-primary">
                      <Zap className="w-3.5 h-3.5 fill-primary text-primary" />
                      <span>SPONSORED</span>
                    </span>
                    <span className="text-[10px] text-zinc-400 font-normal">
                      Premium Category Spot
                    </span>
                  </div>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700 text-white font-bold text-xl flex items-center justify-center shrink-0">
                      {sponsored.logoInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-white truncate">
                        {sponsored.businessName}
                      </h3>
                      <p className="text-xs text-zinc-300 line-clamp-2 mt-0.5">
                        {sponsored.tagline}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    asChild
                    className="w-full bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 hover:border-zinc-600 rounded-xl font-medium"
                  >
                    <Link to={sponsored.href}>View Business &rarr;</Link>
                  </Button>
                </div>
              );
            }
            return (
              <div className="rounded-2xl p-4 bg-zinc-900/60 border border-dashed border-zinc-800 text-center">
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-primary uppercase tracking-wider mb-1">
                  <Zap className="w-3 h-3 fill-primary text-primary" />
                  <span>PREMIUM CATEGORY SPOT</span>
                </div>
                <p className="text-xs text-zinc-400 mb-3">
                  Be the exclusive sponsored business featured in all{" "}
                  {category?.name || "this category"} profiles.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  asChild
                  className="w-full text-xs border-zinc-700 text-zinc-200 hover:bg-zinc-800 hover:text-white"
                >
                  <Link to="/advertise">Reserve Spot (Rs 500/mo)</Link>
                </Button>
              </div>
            );
          })()}

          {business.hours && business.hours.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h2 className="font-semibold mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Opening Hours
                </h2>
                <ul className="space-y-1 text-sm">
                  {business.hours.map((h) => (
                    <li key={h.day} className="flex justify-between">
                      <span className="text-muted-foreground">{h.day}</span>
                      <span>{h.hours}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Feedback tabs: report issue, request feature, share feedback, leave review */}
          <BusinessFeedbackTabs
            businessId={row!.id}
            businessName={business.name}
            businessSlug={business.slug}
            user={user}
          />

          {/* Public roadmap & voting */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start gap-3 justify-between">
                <div>
                  <h2 className="font-semibold flex items-center gap-2">
                    <Rocket className="w-4 h-4 text-primary" /> Public Roadmap
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    See what {business.name} is planning next and vote on the
                    features you want.
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/business/${business.slug}/roadmap`}>
                    View Roadmap
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="text-center text-sm text-muted-foreground py-2">
            <p className="font-medium text-foreground mb-1">
              Support Local Business
            </p>
            <p>Found this business on Heapspark? Reach out and mention us!</p>
          </div>
        </div>
      </div>

      {/* Sticky mobile action bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t flex items-center gap-2 p-3">
        {telUrl && (
          <Button asChild className="flex-1">
            <a href={telUrl}>
              <Phone className="w-4 h-4 mr-1" /> Call
            </a>
          </Button>
        )}
        {waUrl && (
          <Button variant="outline" asChild className="flex-1">
            <a href={waUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-4 h-4 mr-1 text-emerald-600" />{" "}
              WhatsApp
            </a>
          </Button>
        )}
        {business.googleMapsUrl && (
          <Button variant="outline" asChild className="flex-1">
            <a
              href={business.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation className="w-4 h-4" />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
