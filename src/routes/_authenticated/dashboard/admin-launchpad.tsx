import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-launchpad",
)({
  component: () => (
    <DashboardPage
      title="Launchpad"
      description="Moderate all launches across Heapspark."
    />
  ),
});
