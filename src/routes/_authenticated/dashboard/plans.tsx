import { createFileRoute } from "@tanstack/react-router";
import { AdminPlansDashboard } from "@/components/dashboard/AdminPlansDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/plans")({
  head: () => ({
    meta: [
      { title: "Plans (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Manage business plans, Founding status and credits.",
      },
    ],
  }),
  component: () => <AdminPlansDashboard />,
});
