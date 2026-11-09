import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/for-sale")({
  component: () => (
    <DashboardPage
      title="For sale listing"
      description="List items for sale from your business."
    />
  ),
});
