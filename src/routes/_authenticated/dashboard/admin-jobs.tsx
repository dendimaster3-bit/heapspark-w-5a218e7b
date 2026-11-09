import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/admin-jobs")({
  component: () => (
    <DashboardPage
      title="Jobs"
      description="Moderate all job postings across Heapspark."
    />
  ),
});
