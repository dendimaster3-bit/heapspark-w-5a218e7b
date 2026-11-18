import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DashboardHome } from "@/components/dashboard/DashboardHome";
import { CustomerDashboardHome } from "@/components/dashboard/CustomerDashboardHome";
import { AdminOverviewDashboard } from "@/components/dashboard/AdminOverviewDashboard";
import { getMyProfile } from "@/lib/profiles.functions";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: DashboardIndex,
});

function DashboardIndex() {
  const getProfile = useServerFn(getMyProfile);
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  if (profile?.active_mode === "admin") {
    return <AdminOverviewDashboard />;
  }
  if (profile?.active_mode === "customer") {
    return <CustomerDashboardHome />;
  }
  return <DashboardHome />;
}
