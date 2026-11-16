/**
 * Plan comparison table for /for-businesses.
 * Reads plan features from settings.plan_features and prices from settings.
 * Each plan has a "Choose" button that scrolls to the form and pre-selects the plan.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSettings } from "@/lib/directory.functions";
import { getPlanFeatures, type PlanFeatures } from "@/lib/features.functions";

const PLAN_ORDER = ["free", "spark", "blaze"] as const;
const PLAN_LABEL: Record<string, string> = {
  free: "Free",
  spark: "Spark",
  blaze: "Blaze",
};

const FEATURE_ROWS: {
  key: keyof PlanFeatures;
  label: string;
  type: "bool" | "num";
}[] = [
  { key: "photo_limit", label: "Photos", type: "num" },
  { key: "can_reply", label: "Reply to reviews", type: "bool" },
  { key: "review_stand", label: "Review stand", type: "bool" },
  { key: "widget_tabs", label: "Widget tabs", type: "num" },
  {
    key: "widget_branding_removable",
    label: "Remove widget branding",
    type: "bool",
  },
  { key: "widget_domains", label: "Widget domains", type: "num" },
  { key: "public_roadmap", label: "Public roadmap", type: "bool" },
  { key: "jobs", label: "Post jobs", type: "bool" },
  { key: "featured_jobs_days", label: "Featured job days", type: "num" },
  { key: "review_insights", label: "Review insights", type: "bool" },
  { key: "search_boost", label: "Search boost", type: "bool" },
  { key: "ad_discount_pct", label: "Ad discount %", type: "num" },
  {
    key: "featured_business_included",
    label: "Featured included",
    type: "bool",
  },
  { key: "launch_credits_per_year", label: "Launch credits/yr", type: "num" },
  { key: "audit_credits_per_year", label: "Audit credits/yr", type: "num" },
  { key: "sale_discount_pct", label: "For sale discount %", type: "num" },
  { key: "staff_logins", label: "Staff logins", type: "num" },
  { key: "showcase_layouts", label: "Showcase layouts", type: "num" },
  { key: "showcase_count", label: "Showcase count", type: "num" },
  { key: "showcase_max_picks", label: "Showcase max picks", type: "num" },
  { key: "job_postings", label: "Job postings/mo", type: "num" },
  { key: "sale_listings", label: "Sale listings", type: "num" },
  { key: "launches", label: "Launches", type: "num" },
  { key: "smart_website_included", label: "Smart Website free", type: "bool" },
];

export function PlanComparisonTable({
  onChoose,
}: {
  onChoose?: (plan: string) => void;
}) {
  const fetchSettings = useServerFn(getSettings);
  const fetchFeatures = useServerFn(getPlanFeatures);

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

  const priceFor = (plan: string): string => {
    if (!settings) return "—";
    if (plan === "free") return "Rs 0";
    const s = settings as unknown as Record<string, unknown>;
    const monthly = s[`${plan}_monthly_rs`];
    const annual = s[`${plan}_annual_rs`];
    return `Rs ${Number(monthly ?? 0)}/mo · Rs ${Number(annual ?? 0)}/yr`;
  };

  return (
    <Card>
      <CardContent className="p-5">
        <h2 className="text-xl font-bold mb-1">Compare Plans</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Choose the plan that fits your business. Upgrade anytime.
        </p>
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left font-medium py-3 pr-4">Feature</th>
                {PLAN_ORDER.map((plan) => (
                  <th
                    key={plan}
                    className="text-center font-semibold py-3 px-2"
                  >
                    {PLAN_LABEL[plan]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="py-3 pr-4 text-muted-foreground">Price</td>
                {PLAN_ORDER.map((plan) => (
                  <td key={plan} className="text-center py-3 px-2 text-xs">
                    {priceFor(plan)}
                  </td>
                ))}
              </tr>
              {FEATURE_ROWS.map((row) => (
                <tr key={row.key} className="border-b border-border">
                  <td className="py-2.5 pr-4 text-muted-foreground">
                    {row.label}
                  </td>
                  {PLAN_ORDER.map((plan) => {
                    const val = features?.[plan]?.[row.key];
                    return (
                      <td key={plan} className="text-center py-2.5 px-2">
                        {row.type === "bool" ? (
                          val ? (
                            <Check className="w-4 h-4 text-primary inline" />
                          ) : (
                            <X className="w-4 h-4 text-muted-foreground/40 inline" />
                          )
                        ) : (
                          <span className="font-medium">
                            {String(val ?? 0)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td className="py-3 pr-4"></td>
                {PLAN_ORDER.map((plan) => (
                  <td key={plan} className="text-center py-3 px-2">
                    <Button
                      size="sm"
                      variant={plan === "blaze" ? "default" : "outline"}
                      onClick={() => onChoose?.(plan)}
                    >
                      Choose {PLAN_LABEL[plan]}
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
