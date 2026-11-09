import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/audit-log")({
  component: () => (
    <DashboardPage
      title="Audit log"
      description="Review admin actions and platform audit history."
    />
  ),
});
