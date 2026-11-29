/**
 * Plan Cards section for /for-businesses (Spark, Blaze, Smart Website).
 * Yearly pricing from the plans table; features from plan_features settings.
 * No free plan for new businesses — existing paying members keep their
 * legacy plan unchanged.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  PackageCheck,
  Sparkles,
  Rocket,
  Search,
  Star,
  MessageSquare,
  Globe,
  Infinity as InfinityIcon,
} from "lucide-react";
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
  getPlans,
  type PlanFeatures,
  type PlanName,
  type PlanRow,
} from "@/lib/features.functions";
import { useAuthSession } from "@/hooks/use-auth-session";

interface FourPlanCardsProps {
  onChoose?: (plan: string) => void;
  selectedPlan?: string;
}

type PlanKey = "spark" | "blaze" | "smart_website";

const TIER_ORDER: Record<PlanName, number> = {
  free: 0,
  spark: 1,
  blaze: 2,
  smart_website: 0,
};

interface PlanDetail {
  badge: string;
  title: string;
  subtitle: string;
  priceYearly: number;
  ctaText: string;
  highlight: boolean;
  disabled: boolean;
  bulletItems: { icon: typeof CheckCircle2; text: string }[];
}

export function FourPlanCards({ onChoose, selectedPlan }: FourPlanCardsProps) {
  const fetchSettings = useServerFn(getSettings);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const fetchMyPlan = useServerFn(getMyActivePlan);
  const fetchPlans = useServerFn(getPlans);
  const { user } = useAuthSession();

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
  const { data: plansData } = useQuery({
    queryKey: ["plans"],
    queryFn: () => fetchPlans(),
    staleTime: 1000 * 60 * 10,
  });

  void features as PlanFeatures | undefined; // keep type import

  const currentPlan: PlanName = myPlanData?.plan ?? "free";
  const hasBusiness = !!myPlanData;
  const currentTier = TIER_ORDER[currentPlan];

  const plans = (plansData ?? []) as PlanRow[];
  const planMap: Record<string, PlanRow> = {};
  for (const p of plans) planMap[p.slug] = p;

  const sparkPlan = planMap["spark"];
  const blazePlan = planMap["blaze"];
  const smartWebsitePlan = planMap["smart_website"];

  const sparkPrice =
    sparkPlan?.price_yearly ?? settings?.spark_annual_rs ?? 500;
  const blazePrice =
    blazePlan?.price_yearly ?? settings?.blaze_annual_rs ?? 4500;
  const swPrice = smartWebsitePlan?.price_yearly ?? 5000;

  const getPlanDetails = (key: PlanKey): PlanDetail => {
    const keyTier = TIER_ORDER[key];
    const isCurrent = hasBusiness && keyTier === currentTier;
    const isBelowOrCurrent = hasBusiness && keyTier <= currentTier;
    const isUpgrade = hasBusiness && keyTier > currentTier;

    if (key === "spark") {
      return {
        badge: isCurrent ? "Current plan" : "Most popular",
        title: "Spark",
        subtitle: "Everything to get started",
        priceYearly: sparkPrice,
        ctaText: isCurrent
          ? "Current plan"
          : isUpgrade
            ? "Upgrade to Spark"
            : "Choose Spark",
        highlight: !isCurrent,
        disabled: isBelowOrCurrent,
        bulletItems: [
          { icon: CheckCircle2, text: "Directory profile" },
          { icon: PackageCheck, text: "NFC/QR review stand included" },
          { icon: CheckCircle2, text: "Direct enquiries" },
          { icon: CheckCircle2, text: "SEO-friendly profile" },
          { icon: MessageSquare, text: "Reply to customer reviews" },
          { icon: InfinityIcon, text: "Unlimited photos" },
          { icon: InfinityIcon, text: "Unlimited businesses" },
          { icon: InfinityIcon, text: "Unlimited job postings" },
          { icon: InfinityIcon, text: "Unlimited businesses for sale" },
          { icon: Rocket, text: "Free Launchpad submissions" },
        ],
      };
    }

    if (key === "blaze") {
      return {
        badge: isCurrent ? "Current plan" : "Best value",
        title: "Blaze",
        subtitle: "Everything, unlimited",
        priceYearly: blazePrice,
        ctaText: isCurrent
          ? "Current plan"
          : isUpgrade
            ? "Upgrade to Blaze"
            : "Choose Blaze",
        highlight: !isCurrent,
        disabled: isBelowOrCurrent,
        bulletItems: [
          { icon: CheckCircle2, text: "Everything in Spark" },
          { icon: Sparkles, text: "Smart Website included" },
          { icon: Star, text: "Featured Business spot included" },
          { icon: Search, text: "Search boost in directory & categories" },
          { icon: Globe, text: "Public roadmap & voting" },
          { icon: InfinityIcon, text: "Unlimited everything" },
        ],
      };
    }

    return {
      badge: "Standalone",
      title: "Smart Website",
      subtitle: "5-page website, no directory plan",
      priceYearly: swPrice,
      ctaText: "Choose Smart Website",
      highlight: false,
      disabled: false,
      bulletItems: [
        { icon: Globe, text: "5-page Smart Website" },
        { icon: CheckCircle2, text: "Domain & hosting included" },
        { icon: CheckCircle2, text: "Unlimited pages" },
        { icon: CheckCircle2, text: "Maintenance included" },
      ],
    };
  };

  const planKeys: PlanKey[] = ["spark", "blaze", "smart_website"];

  const handleSelect = (key: PlanKey, disabled: boolean) => {
    if (disabled) return;
    if (onChoose) {
      onChoose(key);
      return;
    }
    const target = document.getElementById("list-your-business");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else if (typeof window !== "undefined") {
      window.location.href = `/for-businesses?plan=${key}#list-your-business`;
    }
  };

  return (
    <section className="mb-16">
      <div className="text-center max-w-2xl mx-auto mb-6">
        <h2 className="text-3xl font-extrabold tracking-tight mb-2">
          Choose Your Membership Plan
        </h2>
        <p className="text-muted-foreground text-sm">
          Simple, transparent yearly pricing. Blaze includes every feature with
          no limits.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch max-w-4xl mx-auto">
        {planKeys.map((key) => {
          const details = getPlanDetails(key);
          const isSelected = selectedPlan?.startsWith(key);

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
                  <div className="pt-2">
                    <h3 className="font-bold text-xl tracking-tight mb-1">
                      {details.title}
                    </h3>
                    <p className="text-xs text-muted-foreground min-h-[1.25rem]">
                      {details.subtitle}
                    </p>
                  </div>

                  <div className="my-5">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-extrabold text-primary">
                        Rs {details.priceYearly.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        /year
                      </span>
                    </div>
                  </div>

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

      <div className="mt-10 max-w-2xl mx-auto lg:hidden">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="diff">
            <AccordionTrigger className="text-sm font-semibold">
              What's the difference between the plans?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2">
              <p>
                <strong className="text-foreground">Spark</strong> gives you a
                directory profile, NFC/QR review stand, direct enquiries,
                replying to reviews, unlimited businesses, job postings,
                businesses for sale, and free Launchpad submissions.
              </p>
              <p>
                <strong className="text-foreground">Blaze</strong> includes
                everything in Spark plus a Smart Website, Featured Business
                spot, search boost, and public roadmap — all unlimited.
              </p>
              <p>
                <strong className="text-foreground">Smart Website</strong> is a
                standalone 5-page website with domain and hosting, not a
                directory plan.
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
