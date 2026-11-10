import { createFileRoute } from "@tanstack/react-router";
import { FeedbackBoardDashboard } from "@/components/dashboard/FeedbackBoardDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/feedback-board",
)({
  component: FeedbackBoardDashboard,
});
