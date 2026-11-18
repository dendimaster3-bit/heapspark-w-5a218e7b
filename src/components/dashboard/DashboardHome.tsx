import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyBusinesses } from "@/lib/directory.functions";
import { getMyActivePlan, getPlanFeatures } from "@/lib/features.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getBusinessTasks } from "@/lib/tasks.functions";
import { DashboardTasksCard } from "@/components/dashboard/DashboardTasksCard";
import { useTaskPrefs } from "@/hooks/use-task-prefs";
import {
  Plus,
  Store,
  Clock,
  ExternalLink,
  Edit,
  Crown,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export function DashboardHome() {
  const fetchMine = useServerFn(getMyBusinesses);
  const fetchPlan = useServerFn(getMyActivePlan);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const fetchTasks = useServerFn(getBusinessTasks);
  const { user } = useAuthSession();
  const { snoozes, onSnooze, onDismiss, onRestore, onTotalChange } =
    useTaskPrefs("business");

  const { data: businesses, isLoading } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchMine(),
  });

  const { data: myPlan } = useQuery({
    queryKey: ["my-active-plan"],
    queryFn: () => fetchPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });
  const { data: features } = useQuery({
    queryKey: ["plan-features"],
    queryFn: () => fetchFeatures(),
    staleTime: 1000 * 60 * 10,
  });

  const selectedBizId = businesses?.[0]?.id;
  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ["business-tasks", user?.id, selectedBizId],
    queryFn: () =>
      user?.id
        ? fetchTasks({
            data: { userId: user.id, businessId: selectedBizId ?? null },
          })
        : null,
    enabled: !!user?.id,
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const list = businesses ?? [];
  const plan = (myPlan?.plan ?? "free") as "free" | "spark" | "blaze";
  const bizLimit = features?.[plan]?.business_limit;
  const limitText =
    bizLimit === null || bizLimit === undefined
      ? "Unlimited"
      : String(bizLimit);
  const planInfo = {
    free: { icon: CheckCircle2, label: "Free" },
    spark: { icon: Sparkles, label: "Spark" },
    blaze: { icon: Crown, label: "Blaze" },
  }[plan];
  const PlanIcon = planInfo.icon;

  const planBanner = (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <PlanIcon className="w-5 h-5 text-primary" />
            <span className="font-semibold capitalize">{plan}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
              {list.length} of {limitText} business
              {list.length !== 1 ? "es" : ""}
            </span>
          </div>
          <div className="ml-auto flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/billing">Manage billing</Link>
            </Button>
            {(bizLimit === null ||
              bizLimit === undefined ||
              list.length < bizLimit) && (
              <Button asChild size="sm">
                <Link to="/for-businesses">
                  <Plus className="w-4 h-4 mr-1" /> Add business
                </Link>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!list.length) {
    return (
      <div className="space-y-6">
        <DashboardTasksCard
          tasks={tasksData?.tasks ?? []}
          total={tasksData?.total ?? 0}
          isLoading={tasksLoading}
          snoozes={snoozes}
          onSnooze={onSnooze}
          onDismiss={onDismiss}
          onRestore={onRestore}
          onTotalChange={onTotalChange}
        />
        {planBanner}
        <Card>
          <CardContent className="p-8 text-center">
            <Store className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h2 className="text-xl font-bold mb-1">No businesses listed yet</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              List your business on Heapspark to get discovered across
              Mauritius, receive your NFC/QR Review Stand and collect customer
              reviews.
            </p>
            <Button asChild>
              <Link to="/for-businesses">
                <Plus className="w-4 h-4 mr-2" /> List Your Business
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardTasksCard
        tasks={tasksData?.tasks ?? []}
        total={tasksData?.total ?? 0}
        isLoading={tasksLoading}
        snoozes={snoozes}
        onSnooze={onSnooze}
        onDismiss={onDismiss}
        onRestore={onRestore}
        onTotalChange={onTotalChange}
      />
      {planBanner}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Your Businesses</h1>
          <p className="text-sm text-muted-foreground">
            Manage your listed businesses and check their status.
          </p>
        </div>
        <Button asChild>
          <Link to="/for-businesses">
            <Plus className="w-4 h-4 mr-2" /> Add Business
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((b) => (
          <Card key={b.id} className="overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  {b.logo ? (
                    <img
                      src={b.logo}
                      alt={b.name}
                      className="w-12 h-12 rounded-xl object-cover bg-muted"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl">
                      {b.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-base line-clamp-1">
                      {b.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {b.district_slug} · {b.locality_slug}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                    b.status === "active"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : b.status === "pending"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-red-500/10 text-red-600"
                  }`}
                >
                  {b.status === "pending" ? "Under Review" : b.status}
                </span>
              </div>

              {b.status === "pending" && (
                <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-500/10 p-2.5 rounded-lg mb-3">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>
                    Pending superadmin approval / payment confirmation.
                  </span>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <Link to="/dashboard/business-profile">
                    <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit Profile
                  </Link>
                </Button>
                {b.status === "active" && (
                  <Button variant="ghost" size="sm" asChild className="flex-1">
                    <Link to={`/business/${b.slug}`} target="_blank">
                      <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> View
                      Public
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
