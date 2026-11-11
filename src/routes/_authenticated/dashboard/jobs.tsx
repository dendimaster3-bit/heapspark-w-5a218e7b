import { createFileRoute } from "@tanstack/react-router";
import { JobsDashboard } from "@/components/dashboard/JobsDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/jobs")({
  component: JobsDashboard,
});
