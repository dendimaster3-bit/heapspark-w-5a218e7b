/**
 * Three Plan Cards section for /for-businesses (Free, Spark, Blaze).
 * Styled with dark card, border, top badge, big orange price,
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
import { getPlanFeatures, type PlanFeatures } from "@/lib/features.functions";
import { useFoundingCount } from "@/hooks/use-directory-data";

interface FourPlanCardsProps {
  onChoose?: (plan: string) => void;
  selectedPlan?: string;
  cycle?: "monthly" | "yearly";
}

type PlanKey = "free" | "spark" | "blaze";

export function FourPlanCards({
  onChoose,
  selectedPlan,
  cycle: cycleProp = "monthly",
}: FourPlanCardsProps) {
  const fetchSettings = useServerFn(getSettings);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const { data: foundingCount = 0 } = useFoundingCount();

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

  const sparkMonthly = settings?.spark_monthly_rs ?? 250;
  const sparkAnnual = settings?.spark_annual_rs ?? 2500;
  const blazeMonthly = settings?.blaze_monthly_rs ?? 1500;
  const blazeAnnual = settings?.blaze_annual_rs ?? 15000;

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

    if (key === "spark") {
      return {
        badge: foundingAvailable ? "Founding Member" : null,
        title: "Spark",
        subtitle: "Review Stand included",
        priceMonthly: foundingAvailable ? 250 : sparkMonthly,
        priceAnnual: foundingAvailable ? 2500 : sparkAnnual,
        saveText: "save Rs 500",
        ctaText: foundingAvailable
          ? "Claim Founding Membership"
          : "Choose Spark",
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

    // blaze
    return {
      badge: "Everything, unlimited",
      title: "Blaze",
      subtitle: "Full platform · No limits",
      priceMonthly: blazeMonthly,
      priceAnnual: blazeAnnual,
      saveText: "save Rs 3,000",
      ctaText: "Choose Blaze",
      highlight: false,
      bulletItems: [
        { icon: CheckCircle2, text: "Everything in Spark" },
        { icon: Sparkles, text: "Featured Business spot included" },
        { icon: Search, text: "Search boost in directory & categories" },
        { icon: Star, text: "Review insights & analytics" },
        { icon: Rocket, text: "1 Launch credit + 1 Audit credit / year" },
        { icon: Tag, text: "20% off ad spots · 50% off sale listings" },
        { icon: Globe, text: "Public roadmap & voting" },
        { icon: ShieldCheck, text: "Unlimited staff logins" },
        {
          icon: InfinityIcon,
          text: "Unlimited photos, widgets, domains, showcases",
        },
      ],
    };
  };

  const planKeys: PlanKey[] = ["free", "spark", "blaze"];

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

  const yearlySavingsTotal = sparkAnnual + blazeAnnual;
  const yearlySavingsVsMonthly =
    sparkMonthly * 12 + blazeMonthly * 12 - yearlySavingsTotal;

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
                review insights, launch & audit credits, 50% off sale listings,
                unlimited staff, photos, widgets, domains and showcases.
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
                Spark. Upgrading to Blaze charges the normal price for that tier
                while keeping the Founding badge.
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
                The first {foundingSpots} businesses that pay for Spark become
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
                  All founding spots have been claimed. Blaze is the recommended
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
