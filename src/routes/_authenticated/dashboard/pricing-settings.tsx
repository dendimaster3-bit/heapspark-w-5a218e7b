import { createFileRoute } from "@tanstack/react-router";
import { AdminPricingDashboard } from "@/components/dashboard/AdminPricingDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/pricing-settings",
)({
  head: () => ({
    meta: [
      { title: "Pricing & settings (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Manage platform-wide pricing, settings and configuration.",
      },
    ],
  }),
  component: () => <AdminPricingDashboard />,
});
