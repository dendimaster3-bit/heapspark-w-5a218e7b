import { createFileRoute } from "@tanstack/react-router";
import { AdminAuditLogDashboard } from "@/components/dashboard/AdminAuditLogDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/audit-log")({
  head: () => ({
    meta: [
      { title: "Audit log (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Review admin actions and platform audit history.",
      },
    ],
  }),
  component: () => <AdminAuditLogDashboard />,
});
