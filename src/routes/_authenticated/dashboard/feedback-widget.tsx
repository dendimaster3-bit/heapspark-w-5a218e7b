import { createFileRoute } from "@tanstack/react-router";
import { WidgetDashboard } from "@/components/dashboard/WidgetDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/feedback-widget",
)({
  component: WidgetDashboard,
});
