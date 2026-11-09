import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/review-showcase",
)({
  component: () => (
    <DashboardPage
      title="Review showcase"
      description="Display your best reviews with a shareable showcase widget."
    />
  ),
});
