import { createFileRoute } from "@tanstack/react-router";
import { ReferralDashboard } from "@/components/dashboard/ReferralDashboard";
import { fetchReferralDashboard } from "@/lib/referral.functions";

export const Route = createFileRoute(
  "/_authenticated/dashboard/business-referrals",
)({
  head: () => ({
    meta: [
      { title: "Referrals | Heapspark" },
      {
        name: "description",
        content:
          "Your Heapspark referral dashboard — code, earnings and payouts.",
      },
    ],
  }),
  loader: async ({ context }) => {
    return context.queryClient.ensureQueryData({
      queryKey: ["referral-dashboard"],
      queryFn: () => fetchReferralDashboard(),
    });
  },
  component: () => {
    const data = Route.useLoaderData();
    return <ReferralDashboard initialData={data} />;
  },
});
