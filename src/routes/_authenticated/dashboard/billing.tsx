import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/billing")({
  component: () => (
    <DashboardPage
      title="Billing"
      description="Manage your membership, invoices and payment methods."
    />
  ),
});
