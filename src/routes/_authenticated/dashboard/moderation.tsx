import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/moderation")({
  component: () => (
    <DashboardPage
      title="Moderation"
      description="Review flagged reviews, feedback and listings for moderation."
    />
  ),
});
