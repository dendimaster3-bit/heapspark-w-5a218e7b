import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute(
  "/_authenticated/dashboard/feedback-board",
)({
  component: () => (
    <DashboardPage
      title="Feedback board"
      description="Collect and manage feature requests and feedback from your customers."
    />
  ),
});
