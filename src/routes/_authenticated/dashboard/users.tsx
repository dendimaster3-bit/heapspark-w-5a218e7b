import { createFileRoute } from "@tanstack/react-router";
import { AdminUsersDashboard } from "@/components/dashboard/AdminUsersDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/users")({
  head: () => ({
    meta: [
      { title: "Users (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Manage Heapspark users and their roles.",
      },
    ],
  }),
  component: () => <AdminUsersDashboard />,
});
