import { createFileRoute } from "@tanstack/react-router";
import { MyReviewsDashboard } from "@/components/dashboard/MyReviewsDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/my-reviews")({
  component: () => <MyReviewsDashboard />,
});
