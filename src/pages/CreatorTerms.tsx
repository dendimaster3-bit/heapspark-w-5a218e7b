import { Link } from "@tanstack/react-router";
import { SEOHead } from "@/components/SEOHead";

const SECTIONS = [
  {
    h: "Age requirement",
    p: "You must be 18 or over to join as a creator. We verify your date of birth at sign-up.",
  },
  {
    h: "Disclosure on every paid post",
    p: "Every piece of content you create for a task must clearly show it is paid — using #ad or the platform's Paid partnership label. Submissions without the disclosure tick cannot be sent.",
  },
  {
    h: "Content rights",
    p: "By submitting, you give Heapspark and the funding business (if any) the right to reuse the content in any media, forever.",
  },
  {
    h: "No paid Heapspark reviews",
    p: "A task can never ask for a Heapspark review or star rating. You cannot review a business whose task you claimed for 90 days after the claim.",
  },
  {
    h: "3-day hold",
    p: "Rewards are credited on approval with a 3-day hold before they become available to withdraw.",
  },
  {
    h: "Strikes and pausing",
    p: "Missed deadlines, deleted posts during the hold, or rule breaches give strikes. At 3 strikes your creator account is paused and you are notified. Superadmin can lift a pause.",
  },
  {
    h: "Payouts",
    p: "Withdraw available earnings by bank transfer or as Heapspark credit (with a 10% bonus on creator earnings). Bank transfer details are locked for 7 days after any change.",
  },
  {
    h: "Fraud",
    p: "Heapspark can withhold rewards for fraud, including duplicate file uploads, fake follower proof, or undisclosed paid content.",
  },
];

export default function CreatorTerms() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Creator Terms — Heapspark Creators"
        description="The terms for Heapspark creators: 18+, disclosure on every paid post, content rights, 3-day hold, strikes and payouts."
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link to="/creator" className="text-sm text-primary hover:underline">
          ← Back to creators
        </Link>
        <h1 className="mt-4 text-3xl font-bold">Creator Terms</h1>
        <p className="mt-2 text-muted-foreground">
          Last updated: November 2026
        </p>
        <div className="mt-8 space-y-6">
          {SECTIONS.map((s) => (
            <div key={s.h}>
              <h2 className="text-lg font-semibold">{s.h}</h2>
              <p className="mt-2 text-muted-foreground">{s.p}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-xl border border-border bg-muted/30 p-6">
          <p className="text-sm text-muted-foreground">
            Heapspark can change these terms with 30 days' notice.
          </p>
        </div>
      </div>
    </div>
  );
}
