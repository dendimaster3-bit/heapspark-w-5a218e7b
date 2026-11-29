import { useState } from "react";
import { Layout, Star, FileCheck2, CheckCircle2, Zap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AD_LIMITS } from "@/data/advertising";
import {
  getActiveAdBookings,
  getActiveAuditCount,
} from "@/lib/phase2b.functions";
import { SidebarAdForm } from "@/components/advertise/SidebarAdForm";
import { FeaturedBusinessForm } from "@/components/advertise/FeaturedBusinessForm";
import { PremiumCategoryForm } from "@/components/advertise/PremiumCategoryForm";
import { AuditBusinessForm } from "@/components/advertise/AuditBusinessForm";

export default function Advertise() {
  const [activeTab, setActiveTab] = useState<
    "sidebar" | "featured" | "category" | "audit"
  >("sidebar");

  const fetchAdBookings = useServerFn(getActiveAdBookings);
  const { data: activeBookings } = useQuery({
    queryKey: ["ad-bookings", "active"],
    queryFn: () => fetchAdBookings(),
    staleTime: 1000 * 60 * 2,
  });

  const fetchAuditCount = useServerFn(getActiveAuditCount);
  const { data: auditCount } = useQuery({
    queryKey: ["audit-count", "active"],
    queryFn: () => fetchAuditCount(),
    staleTime: 1000 * 60 * 2,
  });

  const activeSidebarBookings =
    activeBookings?.filter(
      (b) => b.product_slug === "main_ad_spot" && b.status === "active",
    ).length ?? 0;
  const activeFeaturedBookings =
    activeBookings?.filter(
      (b) => b.product_slug === "featured_business" && b.status === "active",
    ).length ?? 0;
  const activeCategoryBookings =
    activeBookings?.filter(
      (b) =>
        b.product_slug === "premium_category_spot" && b.status === "active",
    ).length ?? 0;

  const mainSpotsRemaining = Math.max(
    0,
    AD_LIMITS.mainSidebarsTotal - activeSidebarBookings,
  );
  const featuredSpotsRemaining = Math.max(
    0,
    AD_LIMITS.featuredHomepageTotal - activeFeaturedBookings,
  );
  const categorySpotsRemaining = Math.max(
    0,
    AD_LIMITS.premiumCategoryTotal - activeCategoryBookings,
  );
  const auditSpotsRemaining = Math.max(
    0,
    AD_LIMITS.auditMonthlyTotal - (auditCount ?? 0),
  );

  return (
    <div className="container py-12 lg:py-16">
      <SEOHead
        title="Advertise With Us — Heapspark Mauritius"
        description="Amplify your brand visibility across Mauritius. Premium sidebar ad spots, homepage featured placements, category sponsorships and digital business audits."
        canonical="/advertise"
      />

      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <Badge
          variant="outline"
          className="border-primary text-primary px-3 py-1 mb-4 text-xs font-semibold uppercase tracking-wider"
        >
          High-Impact Local Placements
        </Badge>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Advertise Across Mauritius on Heapspark
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Position your brand in front of thousands of local consumers actively
          searching for businesses, services, and experiences every day.
        </p>
      </div>

      {/* 4 Cards Overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
        {/* Card 1 */}
        <Card
          onClick={() => setActiveTab("sidebar")}
          className={`cursor-pointer transition-all border-2 text-left relative overflow-hidden ${
            activeTab === "sidebar"
              ? "border-primary shadow-lg ring-1 ring-primary/30"
              : "hover:border-primary/50"
          }`}
        >
          <CardContent className="p-5 flex flex-col h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                <Layout className="w-5 h-5" />
              </div>
              <Badge variant="secondary" className="text-[11px] font-semibold">
                {mainSpotsRemaining} spots left
              </Badge>
            </div>
            <h2 className="font-bold text-lg mb-1">Main Ad Spot</h2>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
              Fixed sidebars on desktop across all website pages.
            </p>
            <div className="mt-auto pt-3 border-t flex items-baseline justify-between">
              <div>
                <span className="text-xl font-extrabold text-primary">
                  Rs 1,000
                </span>
                <span className="text-xs text-muted-foreground"> / month</span>
              </div>
              <span className="text-xs text-primary font-semibold flex items-center">
                Select &rarr;
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2 */}
        <Card
          onClick={() => setActiveTab("featured")}
          className={`cursor-pointer transition-all border-2 text-left relative overflow-hidden ${
            activeTab === "featured"
              ? "border-primary shadow-lg ring-1 ring-primary/30"
              : "hover:border-primary/50"
          }`}
        >
          <CardContent className="p-5 flex flex-col h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                <Star className="w-5 h-5" />
              </div>
              <Badge variant="secondary" className="text-[11px] font-semibold">
                {featuredSpotsRemaining} spots left
              </Badge>
            </div>
            <h2 className="font-bold text-lg mb-1">Featured Business</h2>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
              Homepage featured showcase with prime visibility.
            </p>
            <div className="mt-auto pt-3 border-t flex items-baseline justify-between">
              <div>
                <span className="text-xl font-extrabold text-primary">
                  Rs 500
                </span>
                <span className="text-xs text-muted-foreground"> / month</span>
              </div>
              <span className="text-xs text-primary font-semibold flex items-center">
                Select &rarr;
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3 */}
        <Card
          onClick={() => setActiveTab("category")}
          className={`cursor-pointer transition-all border-2 text-left relative overflow-hidden ${
            activeTab === "category"
              ? "border-primary shadow-lg ring-1 ring-primary/30"
              : "hover:border-primary/50"
          }`}
        >
          <CardContent className="p-5 flex flex-col h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <Badge variant="secondary" className="text-[11px] font-semibold">
                {categorySpotsRemaining} slots left
              </Badge>
            </div>
            <h2 className="font-bold text-lg mb-1">Premium Category Spot</h2>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
              Sponsor banner on every profile in your category.
            </p>
            <div className="mt-auto pt-3 border-t flex items-baseline justify-between">
              <div>
                <span className="text-xl font-extrabold text-primary">
                  Rs 500
                </span>
                <span className="text-xs text-muted-foreground"> / month</span>
              </div>
              <span className="text-xs text-primary font-semibold flex items-center">
                Select &rarr;
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4 */}
        <Card
          onClick={() => setActiveTab("audit")}
          className={`cursor-pointer transition-all border-2 text-left relative overflow-hidden ${
            activeTab === "audit"
              ? "border-primary shadow-lg ring-1 ring-primary/30"
              : "hover:border-primary/50"
          }`}
        >
          <CardContent className="p-5 flex flex-col h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <Badge variant="outline" className="text-[11px] font-semibold">
                {auditSpotsRemaining} left this month
              </Badge>
            </div>
            <h2 className="font-bold text-lg mb-1">Audit Business</h2>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
              Digital presence, SEO, Google Profile & Social audit.
            </p>
            <div className="mt-auto pt-3 border-t flex items-baseline justify-between">
              <div>
                <span className="text-xl font-extrabold text-primary">
                  Rs 500
                </span>
                <span className="text-xs text-muted-foreground"> one-time</span>
              </div>
              <span className="text-xs text-primary font-semibold flex items-center">
                Select &rarr;
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab 1: Main Ad Spot */}
      {activeTab === "sidebar" && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <Layout className="w-4 h-4" /> Option 1: Side Rail Placement
              </div>
              <h2 className="text-2xl md:text-3xl font-bold">
                Main Ad Spot in Sidebar
              </h2>
              <p className="text-muted-foreground">
                Five businesses on each side (10 total slots) that appear
                persistently across the entire website and all directory pages
                on desktop, inspired by the high-converting TrustMRR sidebar
                layout.
              </p>
            </div>

            <div className="bg-card border rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                Placement Specifications
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong>Site-Wide Visibility:</strong> Displays on Homepage,
                    Directory, Categories, Locations, and Business profiles.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong>TrustMRR-Style Aesthetics:</strong> Sleek dark cards
                    with glowing category badge, custom tagline, and direct
                    click-through.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong>Strict Exclusivity:</strong> Exactly 5 spots on the
                    left rail, 5 spots on the right rail. No clutter or rotating
                    banners.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong>Live Spot Counter:</strong> {mainSpotsRemaining}{" "}
                    spots remaining out of {AD_LIMITS.mainSidebarsTotal}.
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">
                    Rs 1,000
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>
              </div>
            </div>

            {/* Visual Preview */}
            <div className="p-4 rounded-2xl bg-muted/40 border space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Live Sidebar Preview (Sample Card)
              </p>
              <div className="p-3.5 rounded-xl border bg-card shadow-xs max-w-xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                    A
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xs font-bold text-foreground">
                      Your Business Name
                    </h4>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                      Your tagline appears here to attract local customers
                    </p>
                    <span className="inline-block mt-1 text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-sm bg-foreground/5 text-foreground/80 border border-foreground/10">
                      Your Category
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SidebarAdForm />
          </div>
        </div>
      )}

      {/* Tab 2: Featured Business */}
      {activeTab === "featured" && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold">
                <Star className="w-4 h-4" /> Option 2: Homepage Spotlight
              </div>
              <h2 className="text-2xl md:text-3xl font-bold">
                Featured Local Business
              </h2>
              <p className="text-muted-foreground">
                Gain premier visibility by being featured in the curated
                showcase right on the Heapspark homepage, where visitors first
                land.
              </p>
            </div>

            <div className="bg-card border rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                Featured Benefits
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Homepage Top Section:</strong> Dedicated card in the
                    "Featured Local Businesses" section.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Exclusive Limit:</strong> Maximum 6 featured
                    businesses at any given time to protect spotlight impact.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Direct Engagement:</strong> Includes direct
                    WhatsApp, Call, Website, and Directions buttons on your
                    card.
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">
                    Rs 500
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <FeaturedBusinessForm />
          </div>
        </div>
      )}

      {/* Tab 3: Premium Category Spot */}
      {activeTab === "category" && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-semibold">
                <Zap className="w-4 h-4" /> Option 3: Category Sponsorship
              </div>
              <h2 className="text-2xl md:text-3xl font-bold">
                Premium Category Spot
              </h2>
              <p className="text-muted-foreground">
                Appear prominently in each business profile within your chosen
                category, positioned right between Contact & Visit and Opening
                Hours.
              </p>
            </div>

            <div className="bg-card border rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                Exclusivity Rules
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>1 Business Per Category:</strong> Strict category
                    monopoly. When you sponsor a category, your banner is the
                    only one shown across all profiles in that sector.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>High-Intent Audience:</strong> Shown to consumers
                    who are actively evaluating providers in your industry.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Live Slot Counter:</strong> {categorySpotsRemaining}{" "}
                    of {AD_LIMITS.premiumCategoryTotal} categories still
                    available across Mauritius.
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">
                    Rs 500
                  </span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>
              </div>
            </div>

            {/* Visual Demo Reference */}
            <div className="p-4 rounded-2xl bg-muted/40 border space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Profile Placement Demo (As shown in reference)
              </p>
              <div className="rounded-xl p-4 bg-purple-950/40 border border-purple-800/50 shadow-md max-w-sm">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">
                  <Zap className="w-3.5 h-3.5 fill-purple-400" />
                  <span>SPONSORED</span>
                </div>
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-900/60 text-purple-200 font-bold text-lg flex items-center justify-center shrink-0">
                    C
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground">
                      Coconut Grove Tourism
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      Discover Mauritius with our guided tours, boat excursions
                      and private transfers...
                    </p>
                  </div>
                </div>
                <div className="w-full py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold text-center">
                  View Business &rarr;
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <PremiumCategoryForm />
          </div>
        </div>
      )}

      {/* Tab 4: Audit Business */}
      {activeTab === "audit" && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold">
                <FileCheck2 className="w-4 h-4" /> Option 4: Digital Health
                Check
              </div>
              <h2 className="text-2xl md:text-3xl font-bold">Audit Business</h2>
              <p className="text-muted-foreground">
                Get an objective, in-depth evaluation of your Mauritian
                business's digital footprint with concrete action items to
                outrank local competitors.
              </p>
            </div>

            <div className="bg-card border rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                What's Included in Your Rs 500 Audit
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Comprehensive Digital Audit:</strong> Full health
                    check across search engines, mobile responsiveness, and page
                    speed.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Actionable Improvement Plan:</strong> Step-by-step
                    quick fixes and long-term recommendations tailored to
                    Mauritius.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>SEO & Social Media Review:</strong> Local keyword
                    rankings, meta tags, Instagram & Facebook engagement audit.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Boost Your Digital Presence:</strong> Google
                    Business Profile health check, review velocity, and
                    citations audit.
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">
                    Rs 500
                  </span>
                  <span className="text-sm text-muted-foreground">
                    one-time
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <AuditBusinessForm />
          </div>
        </div>
      )}
    </div>
  );
}
