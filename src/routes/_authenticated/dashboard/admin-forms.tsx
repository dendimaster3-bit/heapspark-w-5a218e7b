import { createFileRoute } from "@tanstack/react-router";
import { AdminFormsInboxDashboard } from "@/components/dashboard/AdminFormsInboxDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/admin-forms")({
  component: AdminFormsInboxDashboard,
});
