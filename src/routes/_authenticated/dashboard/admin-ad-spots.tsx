import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-ad-spots",
)({
  component: () => (
    <DashboardPage
      title="Ad spots"
      description="Manage advertising spot inventory across Heapspark."
    />
  ),
});
