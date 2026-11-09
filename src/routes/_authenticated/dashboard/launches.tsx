import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/launches")({
  component: () => (
    <DashboardPage
      title="My launches & upvotes"
      description="Products you've launched and upvoted will appear here."
    />
  ),
});
