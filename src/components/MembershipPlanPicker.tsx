import { useState } from "react";
import { Rocket, Check, Sparkles, Wallet, Plus, Minus } from "lucide-react";
import { useSettings } from "@/hooks/use-directory-data";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyBusinesses } from "@/lib/directory.functions";
import { getMyActivePlan } from "@/lib/features.functions";

export type PlanKey = "free" | "spark" | "blaze";
export type CycleKey = "monthly" | "yearly";
export type HardwareOption = "plate-orange" | "plate-black" | "stand";

/** Price per extra review stand/plate beyond the one included with the plan. */
export const EXTRA_HARDWARE_UNIT_RS = 250;

const TIER_ORDER: Record<PlanKey, number> = { free: 0, spark: 1, blaze: 2 };

interface MembershipPlanPickerProps {
  value: string;
  onChange: (value: string) => void;
  hardwareChoice?: HardwareOption;
  onHardwareChange?: (choice: HardwareOption) => void;
  extraHardwareCount?: number;
  onExtraHardwareChange?: (count: number) => void;
}

/** Catalog price IDs (from Payments config) keyed by plan + cycle. */
export const PLAN_PRICE_IDS: Record<
  Exclude<PlanKey, "free">,
  Record<CycleKey, string>
> = {
  spark: {
    monthly: "6af21bab8eb3868097d040e3",
    yearly: "6af21babe14828b1610deece",
  },
  blaze: {
    monthly: "6af21bab367ba1a94af1f5af",
    yearly: "6af21bab315d976d472062d0",
  },
};

/** Parse a picker value ("free" | "spark-monthly" | "blaze-yearly" …). */
export function parsePlanValue(value: string): {
  plan: PlanKey;
  cycle: CycleKey;
} {
  if (value === "free" || value.startsWith("free")) {
    return { plan: "free", cycle: "monthly" };
  }
  const raw = value.split("-")[0];
  const cycle = value.split("-")[1] as CycleKey | undefined;
  let plan: PlanKey = "free";
  if (raw === "spark" || raw === "basic") plan = "spark";
  else if (raw === "blaze" || raw === "pro" || raw === "premium")
    plan = "blaze";
  return {
    plan,
    cycle: cycle === "yearly" ? "yearly" : "monthly",
  };
}

/**
 * Membership plan selector synced with the three plans (Free, Spark, Blaze).
 * Prices come from settings. A monthly/yearly toggle controls the billing
 * cycle. When the user already owns a business on the Free plan, the Free
 * card shows "Active" and the paid cards show "Upgrade".
 */
export default function MembershipPlanPicker({
  value,
  onChange,
  hardwareChoice: externalHardware,
  onHardwareChange,
  extraHardwareCount: externalExtra,
  onExtraHardwareChange,
}: MembershipPlanPickerProps) {
  const [internalHardware, setInternalHardware] =
    useState<HardwareOption>("plate-orange");
  const hardware = externalHardware ?? internalHardware;
  const [internalExtra, setInternalExtra] = useState(0);
  const extraCount = externalExtra ?? internalExtra;

  const setHardware = (choice: HardwareOption) => {
    setInternalHardware(choice);
    onHardwareChange?.(choice);
  };

  const setExtra = (n: number) => {
    const clamped = Math.max(0, Math.min(50, n));
    setInternalExtra(clamped);
    onExtraHardwareChange?.(clamped);
  };

  const { data: settings } = useSettings();
  const { user } = useAuthSession();

  const fetchBusinesses = useServerFn(getMyBusinesses);
  const { data: myBusinesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchBusinesses(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  // Detect the user's actual active plan (highest across their businesses)
  const fetchActivePlan = useServerFn(getMyActivePlan);
  const { data: activePlanData } = useQuery({
    queryKey: ["my-active-plan-picker"],
    queryFn: () => fetchActivePlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const hasBusiness = !!user && (myBusinesses?.length ?? 0) > 0;
  const activePlan: PlanKey = (activePlanData?.plan as PlanKey) ?? "free";
  const isCurrentPlan = (key: PlanKey) => hasBusiness && activePlan === key;
  const isUpgradePlan = (key: PlanKey) =>
    hasBusiness && TIER_ORDER[activePlan] < TIER_ORDER[key];
  // Picker is disabled once the user owns any active membership; they manage
  // their plan from Dashboard → Billing instead of re-choosing it here.
  const pickerLocked = hasBusiness && activePlan !== "free";

  const sparkMonthly = settings?.spark_monthly_rs ?? 250;
  const sparkAnnual = settings?.spark_annual_rs ?? 2500;
  const blazeMonthly = settings?.blaze_monthly_rs ?? 1500;
  const blazeAnnual = settings?.blaze_annual_rs ?? 15000;

  const { plan: selectedPlan, cycle } = parsePlanValue(value);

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
      badge: isCurrentPlan("free") ? "Current plan" : null,
      note: "Basic listing, no payment",
    },
    {
      key: "spark",
      title: "Spark",
      monthly: sparkMonthly,
      annual: sparkAnnual,
      badge: isCurrentPlan("spark") ? "Current plan" : "Most popular",
      note: "Review Stand included",
      highlight: !isCurrentPlan("spark"),
    },
    {
      key: "blaze",
      title: "Blaze",
      monthly: blazeMonthly,
      annual: blazeAnnual,
      badge: isCurrentPlan("blaze") ? "Current plan" : "Everything, unlimited",
      note: "Featured included · Credits · Unlimited staff",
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
        {pickerLocked && (
          <a
            href="/dashboard/billing"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Wallet className="w-3.5 h-3.5" /> Manage billing
          </a>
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
      <div className="grid sm:grid-cols-3 gap-3">
        {plans.map((p) => {
          const planValue = p.key === "free" ? "free" : `${p.key}-${cycle}`;
          const isSelected = selectedPlan === p.key;
          const isActive = isCurrentPlan(p.key);
          const isUpgrade = isUpgradePlan(p.key);
          return (
            <label
              key={p.key}
              className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border hover:border-primary/40"
              } ${p.highlight ? "relative" : ""} ${pickerLocked ? "opacity-50 pointer-events-none" : ""}`}
            >
              <input
                type="radio"
                name="planRadio"
                value={planValue}
                checked={isSelected}
                onChange={(e) => onChange(e.target.value)}
                disabled={isActive || pickerLocked}
                className="sr-only"
              />
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm">{p.title}</span>
                {p.badge && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.badge === "Active"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {p.badge === "Most popular" && (
                      <Sparkles className="w-3 h-3 mr-0.5" />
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
              {isSelected && !isActive && (
                <div className="mt-2 flex items-center gap-1 text-xs text-primary font-medium">
                  <Check className="w-3.5 h-3.5" /> Selected
                </div>
              )}
              {isActive && (
                <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <Check className="w-3.5 h-3.5" /> Current plan
                </div>
              )}
              {isUpgrade && !isSelected && (
                <div className="mt-2 flex items-center gap-1 text-xs text-primary font-medium">
                  <Rocket className="w-3.5 h-3.5" /> Upgrade
                </div>
              )}
            </label>
          );
        })}
      </div>

      {/* When Spark or Blaze is selected, let them choose their hardware */}
      {(selectedPlan === "spark" || selectedPlan === "blaze") && (
        <div className="rounded-xl border border-primary/40 bg-card p-4 sm:p-5 mt-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-bold">
                  Choose Your Included Review Hardware
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                One included free with your membership. Need more for multiple
                counters or branches? Add extras at Rs {EXTRA_HARDWARE_UNIT_RS}{" "}
                each.
              </p>
            </div>
            <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
              Free with plan
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-1">
            {/* Orange QR Plate */}
            <label
              className={`cursor-pointer rounded-lg border-2 p-3 transition-all flex flex-col items-center text-center ${
                hardware === "plate-orange"
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-border hover:border-primary/40 bg-muted/20"
              }`}
            >
              <input
                type="radio"
                name="hardwareRadio"
                value="plate-orange"
                checked={hardware === "plate-orange"}
                onChange={() => setHardware("plate-orange")}
                className="sr-only"
              />
              <div className="w-20 h-24 rounded-md overflow-hidden bg-black/60 mb-2 p-1 flex items-center justify-center">
                <img
                  src="https://vibe.filesafe.space/1794246272879492560/attachments/5bb408ec-a9c8-4c3f-9126-e49e7946eb70.png"
                  alt="QR Code Plate - Orange"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-semibold text-xs">QR Plate · Orange</span>
              <span className="text-[10px] text-muted-foreground mt-0.5">
                Acrylic table/wall plate
              </span>
              <span className="text-[10px] font-semibold text-primary mt-0.5">
                49 available
              </span>
              {hardware === "plate-orange" && (
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                  <Check className="w-3 h-3" /> Selected
                </span>
              )}
            </label>

            {/* Black QR Plate */}
            <label
              className={`cursor-pointer rounded-lg border-2 p-3 transition-all flex flex-col items-center text-center ${
                hardware === "plate-black"
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-border hover:border-primary/40 bg-muted/20"
              }`}
            >
              <input
                type="radio"
                name="hardwareRadio"
                value="plate-black"
                checked={hardware === "plate-black"}
                onChange={() => setHardware("plate-black")}
                className="sr-only"
              />
              <div className="w-20 h-24 rounded-md overflow-hidden bg-black/60 mb-2 p-1 flex items-center justify-center">
                <img
                  src="https://vibe.filesafe.space/1794246272879492560/attachments/d09e705c-2378-4660-81a4-ed2baac56d47.png"
                  alt="QR Code Plate - Black"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-semibold text-xs">QR Plate · Black</span>
              <span className="text-[10px] text-muted-foreground mt-0.5">
                Acrylic table/wall plate
              </span>
              <span className="text-[10px] font-semibold text-primary mt-0.5">
                44 available
              </span>
              {hardware === "plate-black" && (
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                  <Check className="w-3 h-3" /> Selected
                </span>
              )}
            </label>

            {/* NFC ReviewStand */}
            <label
              className={`cursor-pointer rounded-lg border-2 p-3 transition-all flex flex-col items-center text-center ${
                hardware === "stand"
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-border hover:border-primary/40 bg-muted/20"
              }`}
            >
              <input
                type="radio"
                name="hardwareRadio"
                value="stand"
                checked={hardware === "stand"}
                onChange={() => setHardware("stand")}
                className="sr-only"
              />
              <div className="w-20 h-24 rounded-md overflow-hidden bg-black/60 mb-2 p-1 flex items-center justify-center">
                <img
                  src="https://vibe.filesafe.space/1794246272879492560/attachments/23ea5150-2a3e-4d5a-b303-9a2ee1802ea7.png"
                  alt="NFC ReviewStand"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-semibold text-xs">NFC Stand</span>
              <span className="text-[10px] text-muted-foreground mt-0.5">
                NFC Tap + QR stand
              </span>
              <span className="text-[10px] font-semibold text-primary mt-0.5">
                91 available
              </span>
              {hardware === "stand" && (
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                  <Check className="w-3 h-3" /> Selected
                </span>
              )}
            </label>
          </div>

          {/* Extra hardware stepper */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-3 border-t border-border/60">
            <div>
              <span className="text-sm font-semibold">
                Add extra {hardware === "stand" ? "stands" : "plates"}
              </span>
              <p className="text-xs text-muted-foreground mt-0.5">
                Rs {EXTRA_HARDWARE_UNIT_RS} each · charged with your membership
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-lg border bg-muted">
                <button
                  type="button"
                  onClick={() => setExtra(extraCount - 1)}
                  disabled={extraCount <= 0}
                  className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                  aria-label="Decrease extra hardware"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">
                  {extraCount}
                </span>
                <button
                  type="button"
                  onClick={() => setExtra(extraCount + 1)}
                  className="p-2 text-muted-foreground hover:text-foreground"
                  aria-label="Increase extra hardware"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {extraCount > 0 && (
                <span className="text-sm font-semibold text-primary">
                  +Rs {(extraCount * EXTRA_HARDWARE_UNIT_RS).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
