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
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  cycle = "monthly",
}: FourPlanCardsProps) {
  const fetchSettings = useServerFn(getSettings);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const { data: foundingCount = 0 } = useFoundingCount();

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
        badge: "Founding Member",
        title: "Founding Business",
        subtitle: "Review Stand included",
        priceMonthly: foundingAvailable ? 250 : basicMonthly,
        priceAnnual: foundingAvailable ? 2500 : basicAnnual,
        saveText: "save Rs 500",
        ctaText: "Claim Founding Membership",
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
    onChoose?.(key);
    const target = document.getElementById("list-your-business");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="mb-16">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 className="text-3xl font-extrabold tracking-tight mb-2">
          Choose Your Membership Plan
        </h2>
        <p className="text-muted-foreground text-sm">
          Simple, transparent pricing. Every paid plan includes full platform
          features with no hidden fees.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {planKeys.map((key) => {
          const details = getPlanDetails(key);
          const isSelected = selectedPlan?.startsWith(key);
          const price =
            cycle === "yearly" ? details.priceAnnual : details.priceMonthly;

          return (
            <div key={key} className="flex">
              <Card
                className={`relative flex flex-col justify-between w-full rounded-2xl bg-card transition-all ${
                  details.highlight || isSelected
                    ? "border-primary ring-2 ring-primary/40 shadow-xl"
                    : "border-border/80 hover:border-primary/40"
                }`}
              >
                {/* Top Badge */}
                {details.badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-sm ${
                      details.highlight
                        ? "bg-primary text-primary-foreground"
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
                      details.highlight || isSelected ? "default" : "outline"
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
    </section>
  );
}
