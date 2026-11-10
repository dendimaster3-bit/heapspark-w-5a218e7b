import { Rocket, Check } from "lucide-react";
import { useSettings, useFoundingCount } from "@/hooks/use-directory-data";

export type PlanKey = "free" | "basic" | "pro" | "premium";
export type CycleKey = "monthly" | "yearly";

interface MembershipPlanPickerProps {
  value: string;
  onChange: (value: string) => void;
}

/** Catalog price IDs (from Payments config) keyed by plan + cycle. */
export const PLAN_PRICE_IDS: Record<
  Exclude<PlanKey, "free">,
  Record<CycleKey, string>
> = {
  basic: {
    monthly: "6af21bab8eb3868097d040e3",
    yearly: "6af21babe14828b1610deece",
  },
  pro: {
    monthly: "6af21babc28d7aed1ed728d3",
    yearly: "6af21bab367ba1a94af1f5a3",
  },
  premium: {
    monthly: "6af21bab367ba1a94af1f5af",
    yearly: "6af21bab315d976d472062d0",
  },
};

/** Parse a picker value ("free" | "basic-monthly" | "pro-yearly" …). */
export function parsePlanValue(value: string): {
  plan: PlanKey;
  cycle: CycleKey;
} {
  if (value === "free" || value.startsWith("free")) {
    return { plan: "free", cycle: "monthly" };
  }
  const [plan, cycle] = value.split("-") as [PlanKey, CycleKey | undefined];
  return {
    plan: plan ?? "free",
    cycle: cycle === "yearly" ? "yearly" : "monthly",
  };
}

/**
 * Membership plan selector synced with the four plans (Free, Basic, Pro,
 * Premium). Prices come from settings; founding spots apply a locked price
 * to Basic. A monthly/yearly toggle controls the billing cycle.
 */
export default function MembershipPlanPicker({
  value,
  onChange,
}: MembershipPlanPickerProps) {
  const { data: settings } = useSettings();
  const { data: foundingCount = 0 } = useFoundingCount();

  const foundingSpots = settings?.founding_spots ?? 100;
  const slotsLeft = Math.max(0, foundingSpots - foundingCount);
  const foundingAvailable = slotsLeft > 0;

  const { plan: selectedPlan, cycle } = parsePlanValue(value);

  const basicMonthly = settings?.basic_monthly_rs ?? 250;
  const basicAnnual = settings?.basic_annual_rs ?? 2500;
  const proMonthly = settings?.pro_monthly_rs ?? 750;
  const proAnnual = settings?.pro_annual_rs ?? 7500;
  const premiumMonthly = settings?.premium_monthly_rs ?? 1500;
  const premiumAnnual = settings?.premium_annual_rs ?? 15000;

  // Founding locks Basic at Rs 250/mo, Rs 2,500/yr for life.
  const basicDisplayMonthly = foundingAvailable ? 250 : basicMonthly;
  const basicDisplayAnnual = foundingAvailable ? 2500 : basicAnnual;

  const plans: {
    key: PlanKey;
    title: string;
    monthly: number;
    annual: number;
    badge: string | null;
    note: string;
    highlight?: boolean;
  }[] = [
    {
      key: "free",
      title: "Free",
      monthly: 0,
      annual: 0,
      badge: null,
      note: "Basic listing, no payment",
    },
    {
      key: "basic",
      title: "Basic",
      monthly: basicDisplayMonthly,
      annual: basicDisplayAnnual,
      badge: foundingAvailable ? "Founding" : null,
      note: foundingAvailable
        ? "Locked price for life · Review Stand included"
        : "Review Stand included",
      highlight: true,
    },
    {
      key: "pro",
      title: "Pro",
      monthly: proMonthly,
      annual: proAnnual,
      badge: null,
      note: "Search boost · Review insights",
    },
    {
      key: "premium",
      title: "Premium",
      monthly: premiumMonthly,
      annual: premiumAnnual,
      badge: "Best value",
      note: "Featured included · Credits · Branches",
    },
  ];

  const priceFor = (p: (typeof plans)[number]) => {
    if (p.key === "free") return "Rs 0";
    const amt = cycle === "yearly" ? p.annual : p.monthly;
    return `Rs ${amt.toLocaleString()}`;
  };

  const periodFor = (p: (typeof plans)[number]) =>
    p.key === "free" ? "" : cycle === "yearly" ? "/year" : "/month";

  const yearlySaving = (p: (typeof plans)[number]) =>
    p.key === "free" ? 0 : p.monthly * 12 - p.annual;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-base font-semibold">Membership Plan *</span>
        {foundingAvailable ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-bold">
            <Rocket className="w-3.5 h-3.5" />
            {slotsLeft} founding spots left
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted text-muted-foreground px-3 py-1 text-xs font-semibold">
            Founding allocation filled
          </span>
        )}
      </div>

      {/* Billing cycle toggle */}
      <div className="inline-flex items-center rounded-xl border bg-muted p-1">
        <button
          type="button"
          onClick={() => {
            if (selectedPlan !== "free") {
              onChange(`${selectedPlan}-monthly`);
            }
          }}
          className={`px-4 py-1.5 text-sm rounded-lg font-semibold transition-colors ${
            cycle === "monthly"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground"
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => {
            if (selectedPlan !== "free") {
              onChange(`${selectedPlan}-yearly`);
            }
          }}
          className={`px-4 py-1.5 text-sm rounded-lg font-semibold transition-colors ${
            cycle === "yearly"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground"
          }`}
        >
          Yearly
        </button>
      </div>

      {/* Plan cards */}
      <div className="grid sm:grid-cols-2 gap-3">
        {plans.map((p) => {
          const planValue = p.key === "free" ? "free" : `${p.key}-${cycle}`;
          const isSelected = selectedPlan === p.key;
          return (
            <label
              key={p.key}
              className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border hover:border-primary/40"
              } ${p.highlight ? "relative" : ""}`}
            >
              <input
                type="radio"
                name="planRadio"
                value={planValue}
                checked={isSelected}
                onChange={(e) => onChange(e.target.value)}
                className="sr-only"
              />
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm">{p.title}</span>
                {p.badge && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.badge === "Founding"
                        ? "bg-primary text-primary-foreground"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {p.badge === "Founding" && (
                      <Rocket className="w-3 h-3 mr-0.5" />
                    )}
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-primary">
                  {priceFor(p)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {periodFor(p)}
                </span>
              </div>
              {p.key !== "free" &&
                cycle === "yearly" &&
                yearlySaving(p) > 0 && (
                  <p className="text-[11px] text-primary font-medium mt-0.5">
                    Save Rs {yearlySaving(p).toLocaleString()}
                  </p>
                )}
              <p className="text-xs text-muted-foreground mt-1">{p.note}</p>
              {isSelected && (
                <div className="mt-2 flex items-center gap-1 text-xs text-primary font-medium">
                  <Check className="w-3.5 h-3.5" /> Selected
                </div>
              )}
            </label>
          );
        })}
      </div>

      {foundingAvailable && (
        <p className="text-xs text-muted-foreground">
          Founding pricing is available to the first {foundingSpots} activated
          Heapspark Business memberships only — locked at Rs 250/month for life.
        </p>
      )}
    </div>
  );
}
