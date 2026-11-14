import { createFileRoute } from "@tanstack/react-router";
import { SEOHead } from "@/components/SEOHead";

export const Route = createFileRoute("/referral-program/terms")({
  head: () => ({
    meta: [
      { title: "Referral Program Terms | Heapspark" },
      {
        name: "description",
        content: "The terms of the Heapspark Referral Program.",
      },
    ],
  }),
  component: ReferralTerms,
});

function ReferralTerms() {
  return (
    <div className="container max-w-2xl py-16 px-4">
      <SEOHead
        title="Referral Program Terms | Heapspark"
        description="The terms of the Heapspark Referral Program."
        canonical="/referral-program/terms"
      />
      <h1 className="text-3xl font-bold mb-6">Referral Program Terms</h1>
      <div className="prose prose-sm max-w-none text-muted-foreground space-y-4">
        <p>
          Rewards are earned only on payments Heapspark receives for a referred
          business's Spark or Blaze membership. Rewards stop when the business
          stops paying.
        </p>
        <p>
          <strong>7-day payout hold:</strong> Rewards are held for 7 days from
          the payment date before becoming available for bank-transfer
          withdrawal. You can convert rewards to Heapspark credit immediately —
          credit is available to use at checkout right away.
        </p>
        <p>
          <strong>Minimum payout:</strong> Rs 500. You can withdraw by bank
          transfer or convert to Heapspark credit.
        </p>
        <p>
          <strong>Refunds:</strong> If a payment is refunded within the hold
          period, the reward is cancelled. If refunded after payout, the amount
          is deducted from your next payout.
        </p>
        <p>
          <strong>One referrer per business:</strong> The first referral code
          used when a business is listed is the one that earns rewards. Only
          superadmin can change it after the business has paid.
        </p>
        <p>
          <strong>No self-referrals:</strong> You cannot refer your own
          business, and your email, phone or bank account cannot match the
          business owner's.
        </p>
        <p>
          <strong>Fraud:</strong> Heapspark can withhold rewards for suspected
          fraud or abuse.
        </p>
        <p>
          <strong>Changes:</strong> Heapspark can change or end the program with
          30 days' notice.
        </p>
      </div>
    </div>
  );
}
