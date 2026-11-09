import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-for-sale",
)({
  component: () => (
    <DashboardPage
      title="For sale"
      description="Moderate all for-sale listings across Heapspark."
    />
  ),
});
