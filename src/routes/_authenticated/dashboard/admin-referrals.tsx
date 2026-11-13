import { createFileRoute } from "@tanstack/react-router";
import AdminReferralsDashboard from "@/components/dashboard/AdminReferralsDashboard";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-referrals",
)({
  head: () => ({
    meta: [
      { title: "Referrals Admin | Heapspark" },
      {
        name: "description",
        content: "Manage referral payouts, owed balances and status changes.",
      },
    ],
  }),
  component: AdminReferralsDashboard,
});
