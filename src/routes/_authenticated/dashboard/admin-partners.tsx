import { createFileRoute } from "@tanstack/react-router";
import { AdminPartnersDashboard } from "@/components/dashboard/AdminPartnersDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-partners",
)({
  head: () => ({
    meta: [
      { title: "Partner Management | Admin | Heapspark" },
      {
        name: "description",
        content:
          "Manage partner applications, slots, deliverables and barter deals.",
      },
    ],
  }),
  component: AdminPartnersDashboard,
});
