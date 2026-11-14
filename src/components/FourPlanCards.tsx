/**
 * Three Plan Cards section for /for-businesses (Free, Spark, Blaze).
 * Styled with dark card, border, top badge, big orange price,
 * bullet features with icons, and a primary CTA button.
 * Reads prices from settings; features from plan_features settings.
 * When a signed-in user already owns a Free-listed business, Free shows
 * "Current plan" and the paid cards show "Upgrade".
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  PackageCheck,
  Sparkles,
  Rocket,
  Search,
  Briefcase,
  Star,
  MessageSquare,
  Globe,
  Infinity as InfinityIcon,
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
import {
  getPlanFeatures,
  getMyActivePlan,
  type PlanFeatures,
  type PlanName,
} from "@/lib/features.functions";
import { useAuthSession } from "@/hooks/use-auth-session";

interface FourPlanCardsProps {
  onChoose?: (plan: string) => void;
  selectedPlan?: string;
  cycle?: "monthly" | "yearly";
}

type PlanKey = "free" | "spark" | "blaze";

const TIER_ORDER: Record<PlanName, number> = {
  free: 0,
  spark: 1,
  blaze: 2,
};

export function FourPlanCards({
  onChoose,
  selectedPlan,
  cycle: cycleProp = "monthly",
}: FourPlanCardsProps) {
  const fetchSettings = useServerFn(getSettings);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const fetchMyPlan = useServerFn(getMyActivePlan);
  const { user } = useAuthSession();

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
  const { data: myPlanData } = useQuery({
    queryKey: ["my-active-plan"],
    queryFn: () => fetchMyPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  // The user's actual current plan (highest across their businesses).
  const currentPlan: PlanName = myPlanData?.plan ?? "free";
  const hasBusiness = !!myPlanData?.hasBusiness;
  const currentTier = TIER_ORDER[currentPlan];

  const sparkMonthly = settings?.spark_monthly_rs ?? 250;
  const sparkAnnual = settings?.spark_annual_rs ?? 2500;
  const blazeMonthly = settings?.blaze_monthly_rs ?? 1500;
  const blazeAnnual = settings?.blaze_annual_rs ?? 15000;

  const getPlanDetails = (key: PlanKey) => {
    const f: Partial<PlanFeatures> = features?.[key] ?? {};
    const keyTier = TIER_ORDER[key];
    const isCurrent = hasBusiness && keyTier === currentTier;
    // A plan is "locked" (current) if it's the user's active plan.
    // A lower plan than current is also disabled (downgrade happens at renewal).
    const isBelowOrCurrent = hasBusiness && keyTier <= currentTier;
    // Upgrade is available for plans above current.
    const isUpgrade = hasBusiness && keyTier > currentTier;

    if (key === "free") {
      return {
        badge: isCurrent ? "Current plan" : "Free Listing",
        title: "Free",
        subtitle: "Basic presence on Heapspark",
        priceMonthly: 0,
        priceAnnual: 0,
        saveText: null,
        ctaText: isCurrent ? "Current plan" : "Choose Free",
        highlight: false,
        disabled: isBelowOrCurrent,
        bulletItems: [
          { icon: CheckCircle2, text: "Directory profile" },
          { icon: CheckCircle2, text: `Up to ${f.photo_limit ?? 3} photos` },
          { icon: CheckCircle2, text: "Receive customer reviews" },
          { icon: CheckCircle2, text: "SEO-friendly listing" },
          { icon: CheckCircle2, text: "Direct enquiry buttons" },
        ],
      };
    }

    if (key === "spark") {
      return {
        badge: isCurrent ? "Current plan" : "Most popular",
        title: "Spark",
        subtitle: "Review Stand included",
        priceMonthly: sparkMonthly,
        priceAnnual: sparkAnnual,
        saveText: "save Rs 500",
        ctaText: isCurrent
          ? "Current plan"
          : isUpgrade
            ? "Upgrade to Spark"
            : "Choose Spark",
        highlight: !isCurrent,
        disabled: isBelowOrCurrent,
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

    // blaze
    return {
      badge: isCurrent ? "Current plan" : "Everything, unlimited",
      title: "Blaze",
      subtitle: "Full platform · No limits",
      priceMonthly: blazeMonthly,
      priceAnnual: blazeAnnual,
      saveText: "save Rs 3,000",
      ctaText: isCurrent
        ? "Current plan"
        : isUpgrade
          ? "Upgrade to Blaze"
          : "Choose Blaze",
      highlight: false,
      disabled: isBelowOrCurrent,
      bulletItems: [
        { icon: CheckCircle2, text: "Everything in Spark" },
        { icon: Sparkles, text: "Featured Business spot included" },
        { icon: Search, text: "Search boost in directory & categories" },
        { icon: Star, text: "Review insights & analytics" },
        { icon: Rocket, text: "1 Launch credit + 1 Audit credit / year" },
        { icon: Globe, text: "Public roadmap & voting" },
        {
          icon: InfinityIcon,
          text: "Unlimited businesses & photos",
        },
        {
          icon: InfinityIcon,
          text: "Unlimited job postings",
        },
        {
          icon: InfinityIcon,
          text: "Unlimited businesses for sale",
        },
        {
          icon: InfinityIcon,
          text: "Unlimited launches",
        },
        { icon: Briefcase, text: "Smart Website included free" },
      ],
    };
  };

  const planKeys: PlanKey[] = ["free", "spark", "blaze"];

  const handleSelect = (key: PlanKey, disabled: boolean) => {
    if (disabled) return;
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

  const yearlySavingsVsMonthly =
    sparkMonthly * 12 + blazeMonthly * 12 - (sparkAnnual + blazeAnnual);

  return (
    <section className="mb-16">
      <div className="text-center max-w-2xl mx-auto mb-6">
        <h2 className="text-3xl font-extrabold tracking-tight mb-2">
          Choose Your Membership Plan
        </h2>
        <p className="text-muted-foreground text-sm">
          Simple, transparent pricing. Blaze includes every feature with no
          limits.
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
            Save up to Rs {(sparkMonthly * 12 - sparkAnnual).toLocaleString()}{" "}
            per year vs monthly billing
          </p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch max-w-4xl mx-auto">
        {planKeys.map((key) => {
          const details = getPlanDetails(key);
          const isSelected = selectedPlan?.startsWith(key);
          const price =
            cycle === "yearly" ? details.priceAnnual : details.priceMonthly;

          return (
            <div key={key} className="flex">
              <Card
                className={`relative flex flex-col justify-between w-full rounded-2xl bg-card transition-all ${
                  details.highlight || (isSelected && !details.disabled)
                    ? "border-primary ring-2 ring-primary/40 shadow-xl"
                    : details.disabled
                      ? "border-border/60 opacity-70"
                      : "border-border/80 hover:border-primary/40"
                }`}
              >
                {/* Top Badge */}
                {details.badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-sm ${
                      details.disabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : details.highlight
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary border border-primary/30"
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
                    onClick={() => handleSelect(key, details.disabled)}
                    disabled={details.disabled}
                    variant={
                      details.disabled
                        ? "outline"
                        : details.highlight || isSelected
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
                <strong className="text-foreground">Spark</strong> adds the
                NFC/QR Review Stand, direct enquiries, replying to reviews and
                unlimited job posts.
              </p>
              <p>
                <strong className="text-foreground">Blaze</strong> includes
                everything with no limits: featured business spot, search boost,
                review insights, launch & audit credits, unlimited job postings,
                businesses for sale and launches, plus Smart Website free.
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
                Manage your plan anytime from{" "}
                <strong className="text-foreground">Dashboard → Billing</strong>
                .
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
