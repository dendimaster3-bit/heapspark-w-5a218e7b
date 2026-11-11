import { createFileRoute } from "@tanstack/react-router";
import { AdminLaunchpadDashboard } from "@/components/dashboard/AdminLaunchpadDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-launchpad",
)({
  head: () => ({
    meta: [
      { title: "Launchpad (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Moderate all launches across Heapspark.",
      },
    ],
  }),
  component: () => <AdminLaunchpadDashboard />,
});
