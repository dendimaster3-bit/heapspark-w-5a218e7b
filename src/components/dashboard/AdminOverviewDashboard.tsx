import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuthSession } from "@/hooks/use-auth-session";
import {
  Users2,
  Store,
  Star,
  Briefcase,
  ShoppingBag,
  Rocket,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { adminGetOverview, type OverviewStats } from "@/lib/admin.functions";
import { getAdminTasks } from "@/lib/tasks.functions";
import { DashboardTasksCard } from "@/components/dashboard/DashboardTasksCard";
import { useTaskPrefs } from "@/hooks/use-task-prefs";

const PRODUCT_LABELS: Record<string, string> = {
  membership: "Memberships",
  ad_booking: "Ad spots",
  service_website: "Smart websites",
  audit: "Audit business",
  sale_listing: "For-sale listings",
  launch: "Launchpad",
};

export function AdminOverviewDashboard() {
  const fetchOverview = useServerFn(adminGetOverview);
  const fetchTasks = useServerFn(getAdminTasks);
  const { user } = useAuthSession();
  const { snoozes, onSnooze, onDismiss, onRestore, onTotalChange } =
    useTaskPrefs("admin");

  const { data, isLoading } = useQuery<OverviewStats>({
    queryKey: ["admin-overview"],
    queryFn: () => fetchOverview(),
    staleTime: 1000 * 30,
  });

  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ["admin-tasks", user?.id],
    queryFn: () =>
      user?.id ? fetchTasks({ data: { userId: user.id } }) : null,
    enabled: !!user?.id,
    refetchInterval: 30000,
  });

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Users",
      icon: Users2,
      count: data.users,
      delta: data.trends.users.delta,
    },
    {
      label: "Active businesses",
      icon: Store,
      count: data.activeBusinesses,
      delta: data.trends.businesses.delta,
    },
    {
      label: "Active members",
      icon: CreditCard,
      count: data.activeMembers,
      delta: data.trends.members.delta,
    },
    {
      label: "Reviews",
      icon: Star,
      count: data.reviews,
      delta: data.trends.reviews.delta,
    },
    { label: "Open jobs", icon: Briefcase, count: data.openJobs },
    { label: "Live sales", icon: ShoppingBag, count: data.liveSales },
    { label: "Live launches", icon: Rocket, count: data.liveLaunches },
  ];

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

      <div>
        <h1 className="text-2xl font-bold">Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Platform health at a glance. Last 30-day trends shown where available.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="rounded-lg border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-4 h-4 text-primary" />
                  {"delta" in s && s.delta !== undefined && (
                    <Badge variant="secondary" className="text-[10px] gap-0.5">
                      <ArrowUpRight className="w-2.5 h-2.5" />
                      {s.delta}
                    </Badge>
                  )}
                </div>
                <div className="text-2xl font-bold">{s.count}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="rounded-lg border bg-card">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-sm">
              Revenue by product (all-time, paid)
            </h2>
          </div>
          {data.revenueByProduct.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No paid revenue yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.revenueByProduct.map((r) => (
                <div
                  key={r.product_type}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {PRODUCT_LABELS[r.product_type] ?? r.product_type}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {r.count} transaction{r.count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <span className="font-semibold">
                    Rs {r.total.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
