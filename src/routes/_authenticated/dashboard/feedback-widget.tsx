import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/feedback-widget",
)({
  component: () => (
    <DashboardPage
      title="Feedback widget"
      description="Configure an embeddable feedback widget for your website."
    />
  ),
});
