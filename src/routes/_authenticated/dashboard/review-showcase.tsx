import { createFileRoute } from "@tanstack/react-router";
import { ShowcaseDashboard } from "@/components/dashboard/ShowcaseDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/review-showcase",
)({
  component: ShowcaseDashboard,
});
