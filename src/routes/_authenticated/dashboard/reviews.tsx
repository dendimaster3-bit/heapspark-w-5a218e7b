import { createFileRoute } from "@tanstack/react-router";
import { ReviewsDashboard } from "@/components/dashboard/ReviewsDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/reviews")({
  component: () => <ReviewsDashboard />,
});
