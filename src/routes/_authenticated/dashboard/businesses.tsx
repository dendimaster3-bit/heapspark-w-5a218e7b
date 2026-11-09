import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/businesses")({
  component: () => (
    <DashboardPage
      title="Businesses"
      description="Review and manage all listed businesses on Heapspark."
    />
  ),
});
