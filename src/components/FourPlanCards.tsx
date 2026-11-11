/**
 * Four Plan Cards section for /for-businesses (replaces comparison table).
 * Styled like the image with dark card, border, top badge, big orange price,
 * bullet features with icons, and a primary CTA button.
 * Reads prices from settings; features from plan_features settings.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  PackageCheck,
  Sparkles,
  Rocket,
  ShieldCheck,
  Search,
  Briefcase,
  Star,
  MessageSquare,
  Globe,
  Tag,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getSettings } from "@/lib/directory.functions";
import { getPlanFeatures, type PlanFeatures } from "@/lib/features.functions";
import { useFoundingCount } from "@/hooks/use-directory-data";

interface FourPlanCardsProps {
  onChoose?: (plan: string) => void;
  selectedPlan?: string;
  cycle?: "monthly" | "yearly";
}

type PlanKey = "free" | "basic" | "pro" | "premium";

export function FourPlanCards({
  onChoose,
  selectedPlan,
  cycle: cycleProp = "monthly",
}: FourPlanCardsProps) {
  const fetchSettings = useServerFn(getSettings);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const { data: foundingCount = 0 } = useFoundingCount();

  // Internal billing-cycle state so users can preview annual savings before
  // picking a plan. Initialised from the parent prop (driven by the form).
  const [cycle, setCycle] = useState<"monthly" | "yearly">(cycleProp);

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => fetchSettings(),
    staleTime: 1000 * 60 * 10,
  });
  const { data: features } = useQuery({
    queryKey: ["plan-features"],
    queryFn: () => fetchFeatures(),
    staleTime: 1000 * 60 * 10,
  });

  const foundingSpots = settings?.founding_spots ?? 100;
  const slotsLeft = Math.max(0, foundingSpots - foundingCount);
  const foundingAvailable = slotsLeft > 0;

  const basicMonthly = settings?.basic_monthly_rs ?? 250;
  const basicAnnual = settings?.basic_annual_rs ?? 2500;
  const proMonthly = settings?.pro_monthly_rs ?? 750;
  const proAnnual = settings?.pro_annual_rs ?? 7500;
  const premiumMonthly = settings?.premium_monthly_rs ?? 1500;
  const premiumAnnual = settings?.premium_annual_rs ?? 15000;

  const getPlanDetails = (key: PlanKey) => {
    const f: Partial<PlanFeatures> = features?.[key] ?? {};

    if (key === "free") {
      return {
        badge: "Free Listing",
        title: "Free",
        subtitle: "Basic presence on Heapspark",
        priceMonthly: 0,
        priceAnnual: 0,
        saveText: null,
        ctaText: "Choose Free",
        highlight: false,
        bulletItems: [
          { icon: CheckCircle2, text: "Directory profile" },
          { icon: CheckCircle2, text: `Up to ${f.photo_limit ?? 3} photos` },
          { icon: CheckCircle2, text: "Receive customer reviews" },
          { icon: CheckCircle2, text: "SEO-friendly listing" },
          { icon: CheckCircle2, text: "Direct enquiry buttons" },
        ],
      };
    }

    if (key === "basic") {
      return {
        badge: foundingAvailable ? "Founding Member" : null,
        title: "Basic",
        subtitle: "Review Stand included",
        priceMonthly: foundingAvailable ? 250 : basicMonthly,
        priceAnnual: foundingAvailable ? 2500 : basicAnnual,
        saveText: "save Rs 500",
        ctaText: foundingAvailable
          ? "Claim Founding Membership"
          : "Choose Basic",
        highlight: true,
        bulletItems: [
          { icon: CheckCircle2, text: "Directory profile" },
          {
            icon: PackageCheck,
            text: "NFC/QR Review Stand included",
          },
          { icon: CheckCircle2, text: "Direct enquiries" },
          { icon: CheckCircle2, text: "SEO-friendly profile" },
          { icon: MessageSquare, text: "Reply to customer reviews" },
          { icon: Briefcase, text: "Post unlimited jobs" },
        ],
      };
    }

    if (key === "pro") {
      return {
        badge: "Most Popular",
        title: "Pro Business",
        subtitle: "Search boost & review insights",
        priceMonthly: proMonthly,
        priceAnnual: proAnnual,
        saveText: "save Rs 1,500",
        ctaText: "Choose Pro",
        highlight: false,
        // When founding is sold out, Pro is the recommended upgrade path.
        recommended: !foundingAvailable,
        bulletItems: [
          { icon: CheckCircle2, text: "Everything in Basic" },
          { icon: Search, text: "Search boost in directory & categories" },
          { icon: Star, text: "Review insights & analytics" },
          { icon: Sparkles, text: "7-day featured job placements" },
          { icon: Globe, text: "Public roadmap page & voting" },
          { icon: Tag, text: "20% off Main & Category ad spots" },
        ],
      };
    }

    // premium
    return {
      badge: "Best Value",
      title: "Premium",
      subtitle: "Full platform & multi-branch",
      priceMonthly: premiumMonthly,
      priceAnnual: premiumAnnual,
      saveText: "save Rs 3,000",
      ctaText: "Choose Premium",
      highlight: false,
      bulletItems: [
        { icon: CheckCircle2, text: "Everything in Pro" },
        { icon: Sparkles, text: "Featured Business spot included" },
        { icon: Rocket, text: "1 Launch credit + 1 Audit credit / year" },
        { icon: Tag, text: "50% off Business For Sale listing" },
        { icon: Globe, text: "Up to 3 branch locations" },
        { icon: ShieldCheck, text: "Up to 3 staff logins" },
      ],
    };
  };

  const planKeys: PlanKey[] = ["free", "basic", "pro", "premium"];

  const handleSelect = (key: PlanKey) => {
    if (onChoose) {
      onChoose(key);
    }
    const target = document.getElementById("list-your-business");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else if (typeof window !== "undefined") {
      const planParam = key === "free" ? "free" : `${key}-${cycle}`;
      window.location.href = `/for-businesses?plan=${planParam}#list-your-business`;
    }
  };

  // Yearly savings preview text for the toggle.
  const yearlySavingsTotal = basicAnnual + proAnnual + premiumAnnual;
  const yearlySavingsVsMonthly =
    basicMonthly * 12 +
    proMonthly * 12 +
    premiumMonthly * 12 -
    yearlySavingsTotal;

  return (
    <section className="mb-16">
      <div className="text-center max-w-2xl mx-auto mb-6">
        <h2 className="text-3xl font-extrabold tracking-tight mb-2">
          Choose Your Membership Plan
        </h2>
        <p className="text-muted-foreground text-sm">
          Simple, transparent pricing. Every paid plan includes full platform
          features with no hidden fees.
        </p>
      </div>

      {/* Billing cycle toggle */}
      <div className="flex flex-col items-center gap-2 mb-10">
        <div className="inline-flex items-center rounded-xl border bg-muted p-1">
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`px-5 py-2 text-sm rounded-lg font-semibold transition-colors ${
              cycle === "monthly"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle("yearly")}
            className={`px-5 py-2 text-sm rounded-lg font-semibold transition-colors ${
              cycle === "yearly"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Yearly
          </button>
        </div>
        {cycle === "yearly" && yearlySavingsVsMonthly > 0 && (
          <p className="text-xs text-primary font-medium">
            Save up to Rs {(proMonthly * 12 - proAnnual).toLocaleString()} per
            year vs monthly billing
          </p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {planKeys.map((key) => {
          const details = getPlanDetails(key);
          const isSelected = selectedPlan?.startsWith(key);
          const price =
            cycle === "yearly" ? details.priceAnnual : details.priceMonthly;
          const isRecommended = !!details.recommended;

          return (
            <div key={key} className="flex">
              <Card
                className={`relative flex flex-col justify-between w-full rounded-2xl bg-card transition-all ${
                  details.highlight || isSelected
                    ? "border-primary ring-2 ring-primary/40 shadow-xl"
                    : isRecommended
                      ? "border-primary/60 ring-1 ring-primary/25 shadow-lg shadow-primary/10"
                      : "border-border/80 hover:border-primary/40"
                }`}
              >
                {/* Top Badge */}
                {details.badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-sm ${
                      details.highlight
                        ? "bg-primary text-primary-foreground"
                        : isRecommended
                          ? "bg-primary/10 text-primary border border-primary/30"
                          : "bg-muted text-foreground border border-border"
                    }`}
                  >
                    {details.badge}
                  </span>
                )}

                <CardContent className="p-6 md:p-7 flex flex-col h-full text-center">
                  {/* Title & subtitle */}
                  <div className="pt-2">
                    <h3 className="font-bold text-xl tracking-tight mb-1">
                      {details.title}
                    </h3>
                    <p className="text-xs text-muted-foreground min-h-[1.25rem]">
                      {details.subtitle}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="my-5">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-extrabold text-primary">
                        Rs {price.toLocaleString()}
                      </span>
                      {key !== "free" && (
                        <span className="text-sm text-muted-foreground">
                          {cycle === "yearly" ? "/year" : "/month"}
                        </span>
                      )}
                    </div>
                    {key !== "free" && (
                      <p className="text-xs text-muted-foreground mt-1 min-h-[1rem]">
                        {cycle === "yearly" && details.saveText ? (
                          <span className="text-primary font-medium">
                            {details.saveText}
                          </span>
                        ) : (
                          `or Rs ${details.priceAnnual.toLocaleString()}/year`
                        )}
                      </p>
                    )}
                  </div>

                  {/* Features list */}
                  <ul className="text-sm text-left space-y-3 mb-6 flex-1">
                    {details.bulletItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm"
                        >
                          <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-foreground/90">
                            {item.text}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Action button */}
                  <Button
                    onClick={() => handleSelect(key)}
                    variant={
                      details.highlight || isSelected || isRecommended
                        ? "default"
                        : "outline"
                    }
                    className="w-full font-semibold rounded-lg"
                    size="lg"
                  >
                    {details.ctaText}
                  </Button>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Mobile-only plan FAQ: differences + upgrade paths */}
      <div className="mt-10 max-w-2xl mx-auto lg:hidden">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="diff">
            <AccordionTrigger className="text-sm font-semibold">
              What's the difference between the plans?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2">
              <p>
                <strong className="text-foreground">Free</strong> gives you a
                directory profile, up to 3 photos and the ability to receive
                customer reviews — no payment required.
              </p>
              <p>
                <strong className="text-foreground">Basic</strong> adds the
                NFC/QR Review Stand, direct enquiries, replying to reviews and
                unlimited job posts.
              </p>
              <p>
                <strong className="text-foreground">Pro</strong> adds a search
                boost, review insights, 7-day featured jobs, a public roadmap
                page and 20% off ad spots.
              </p>
              <p>
                <strong className="text-foreground">Premium</strong> adds an
                included Featured Business spot, launch & audit credits, 50% off
                Business For Sale listings, up to 3 branches and 3 staff logins.
              </p>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="upgrade">
            <AccordionTrigger className="text-sm font-semibold">
              Can I upgrade or downgrade later?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2">
              <p>
                Yes. Upgrades take effect immediately and are prorated against
                your current plan. Downgrades apply at your next renewal date,
                so you keep the higher-tier features until then.
              </p>
              <p>
                Founding members keep the locked Rs 250/month price for life on
                Basic. Upgrading to Pro or Premium charges the normal price for
                that tier while keeping the Founding badge.
              </p>
              <p>
                Manage your plan anytime from{" "}
                <strong className="text-foreground">Dashboard → Billing</strong>
                .
              </p>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="founding">
            <AccordionTrigger className="text-sm font-semibold">
              What is the Founding membership?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2">
              <p>
                The first {foundingSpots} businesses that pay for Basic become
                Founding members: a locked price of Rs 250/month (Rs 2,500/year)
                for life, plus the Founding badge.
              </p>
              {foundingAvailable ? (
                <p className="text-primary font-medium">
                  {slotsLeft} founding spot{slotsLeft === 1 ? "" : "s"} left —
                  claim yours now.
                </p>
              ) : (
                <p>
                  All founding spots have been claimed. Pro is the recommended
                  next step.
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
