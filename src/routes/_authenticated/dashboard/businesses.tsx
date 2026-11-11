import { createFileRoute } from "@tanstack/react-router";
import { AdminBusinessesDashboard } from "@/components/dashboard/AdminBusinessesDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/businesses")({
  head: () => ({
    meta: [
      { title: "Businesses (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Review and manage all listed businesses on Heapspark.",
      },
    ],
  }),
  component: () => <AdminBusinessesDashboard />,
});
