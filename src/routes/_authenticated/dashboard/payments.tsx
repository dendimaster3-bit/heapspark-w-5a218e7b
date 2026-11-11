import { createFileRoute } from "@tanstack/react-router";
import { AdminPaymentsDashboard } from "@/components/dashboard/AdminPaymentsDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/payments")({
  head: () => ({
    meta: [
      { title: "Payments (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Review all payment transactions on Heapspark.",
      },
    ],
  }),
  component: () => <AdminPaymentsDashboard />,
});
