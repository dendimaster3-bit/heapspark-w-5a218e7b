import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/job-applications",
)({
  component: () => (
    <DashboardPage
      title="Job applications"
      description="Jobs you've applied to through Heapspark will appear here."
    />
  ),
});
