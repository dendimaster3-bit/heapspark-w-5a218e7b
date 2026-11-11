import { createFileRoute } from "@tanstack/react-router";
import { JobApplicationsDashboard } from "@/components/dashboard/JobApplicationsDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/job-applications",
)({
  component: JobApplicationsDashboard,
});
