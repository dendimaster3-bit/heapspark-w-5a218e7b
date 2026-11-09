import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/saved")({
  component: () => (
    <DashboardPage
      title="Saved & enquiries"
      description="Businesses you've saved and enquiries you've sent will appear here."
    />
  ),
});
