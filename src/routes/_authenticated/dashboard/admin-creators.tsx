import { createFileRoute } from "@tanstack/react-router";
import AdminCreatorsDashboard from "@/components/dashboard/AdminCreatorsDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-creators",
)({
  component: AdminCreatorsDashboard,
});
