import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/my-reviews")({
  component: () => (
    <DashboardPage
      title="My reviews"
      description="Reviews you've written for businesses on Heapspark will appear here."
    />
  ),
});
