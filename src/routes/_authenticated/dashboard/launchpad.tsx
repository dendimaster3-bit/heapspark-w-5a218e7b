import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/launchpad")({
  component: () => (
    <DashboardPage
      title="Launchpad"
      description="Launch new products and services on the Heapspark launchpad."
    />
  ),
});
