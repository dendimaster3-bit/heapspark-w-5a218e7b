import { createFileRoute } from "@tanstack/react-router";
import { AdminJobsDashboard } from "@/components/dashboard/AdminJobsDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/admin-jobs")({
  component: AdminJobsDashboard,
});
