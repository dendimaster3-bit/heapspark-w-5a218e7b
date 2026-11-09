import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/reviews")({
  component: () => (
    <DashboardPage
      title="Reviews"
      description="Reviews customers have left for your business will appear here."
    />
  ),
});
