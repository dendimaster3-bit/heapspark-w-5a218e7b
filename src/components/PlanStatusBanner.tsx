/**
 * Plan status banner shown at the top of /for-businesses for signed-in
 * members. Reads the user's active plan (same source as the admin Plans
 * dashboard — the memberships table) and shows a plan-appropriate message
 * with the business count vs the plan's business_limit.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Sparkles, CheckCircle2, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import {
  getMyActivePlan,
  getPlanFeatures,
  type PlanName,
} from "@/lib/features.functions";
import { getMyBusinesses } from "@/lib/directory.functions";
import { useAuthSession } from "@/hooks/use-auth-session";

const PLAN_BANNER: Record<
  PlanName,
  {
    label: string;
    icon: typeof Crown;
    title: string;
    subtitle: string;
  }
> = {
  free: {
    label: "Free",
    icon: CheckCircle2,
    title: "You're on the Free plan",
    subtitle:
      "Basic listing on Heapspark. Upgrade to Spark or Blaze to unlock more features.",
  },
  spark: {
    label: "Spark",
    icon: Sparkles,
    title: "You're on Spark",
    subtitle:
      "Review Stand included. Upgrade to Blaze for unlimited everything.",
  },
  blaze: {
    label: "Blaze",
    icon: Crown,
    title: "You're on Blaze — everything is unlocked",
    subtitle:
      "Unlimited businesses, photos, and all platform features. No limits.",
  },
  smart_website: {
    label: "Smart Website",
    icon: CheckCircle2,
    title: "You're on Smart Website",
    subtitle:
      "Standalone website plan. Add a directory plan to list on Heapspark.",
  },
};

export function PlanStatusBanner() {
  const { user } = useAuthSession();
  const fetchMyPlan = useServerFn(getMyActivePlan);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const fetchMine = useServerFn(getMyBusinesses);

  const { data: myPlan } = useQuery({
    queryKey: ["my-active-plan-banner"],
    queryFn: () => fetchMyPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });
  const { data: features } = useQuery({
    queryKey: ["plan-features"],
    queryFn: () => fetchFeatures(),
    enabled: !!user,
    staleTime: 1000 * 60 * 10,
  });
  const { data: mine } = useQuery({
    queryKey: ["my-businesses-banner"],
    queryFn: () => fetchMine(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  if (!user || !myPlan) return null;

  const plan = myPlan.plan as PlanName;
  const info = PLAN_BANNER[plan];
  const Icon = info.icon;
  const limit = features?.[plan]?.business_limit;
  const count = mine?.length ?? 0;
  const limitText =
    limit === null || limit === undefined ? "Unlimited" : String(limit);

  return (
    <Card className="border-primary/30 bg-primary/5 mb-10">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">{info.title}</h2>
              <p className="text-sm text-muted-foreground">{info.subtitle}</p>
              <p className="text-xs text-muted-foreground mt-1.5">
                <span className="font-semibold text-foreground">{count}</span>{" "}
                of {limitText} business{count !== 1 ? "es" : ""}
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link to="/dashboard/billing">
              <Wallet className="w-4 h-4 mr-1.5" /> Manage billing
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
