import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/business-profile",
)({
  component: () => (
    <DashboardPage
      title="Business profile"
      description="Create and manage your Heapspark business listing here."
      ctaLabel="List your business"
      ctaTo="/for-businesses"
    />
  ),
});
