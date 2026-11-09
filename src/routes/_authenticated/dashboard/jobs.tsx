import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/jobs")({
  component: () => (
    <DashboardPage
      title="Jobs"
      description="Post and manage job openings for your business."
    />
  ),
});
