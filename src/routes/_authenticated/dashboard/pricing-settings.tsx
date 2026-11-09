import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/pricing-settings",
)({
  component: () => (
    <DashboardPage
      title="Pricing & settings"
      description="Manage platform-wide pricing, settings and configuration."
    />
  ),
});
