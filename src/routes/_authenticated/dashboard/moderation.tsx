import { createFileRoute } from "@tanstack/react-router";
import { ModerationDashboard } from "@/components/dashboard/ModerationDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/moderation")({
  component: () => <ModerationDashboard />,
});
