import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/ad-spots")({
  component: () => (
    <DashboardPage
      title="Ad spots"
      description="Manage your advertising spots across Heapspark."
      ctaLabel="Advertise with us"
      ctaTo="/advertise"
    />
  ),
});
