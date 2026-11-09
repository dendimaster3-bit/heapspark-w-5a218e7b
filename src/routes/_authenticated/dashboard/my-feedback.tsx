import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/my-feedback")({
  component: () => (
    <DashboardPage
      title="My feedback"
      description="Feedback you've submitted to businesses will appear here."
    />
  ),
});
