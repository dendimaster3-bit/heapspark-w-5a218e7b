import { createFileRoute } from "@tanstack/react-router";
import { MyFeedbackDashboard } from "@/components/dashboard/MyFeedbackDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/my-feedback")({
  component: MyFeedbackDashboard,
});
