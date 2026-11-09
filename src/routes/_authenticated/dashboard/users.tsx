import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard/users")({
  component: () => (
    <DashboardPage
      title="Users"
      description="Manage Heapspark users and their roles."
    />
  ),
});
