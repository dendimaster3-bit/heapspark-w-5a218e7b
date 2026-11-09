import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/payments")({
  component: () => (
    <DashboardPage
      title="Payments"
      description="Review all payment transactions on Heapspark."
    />
  ),
});
