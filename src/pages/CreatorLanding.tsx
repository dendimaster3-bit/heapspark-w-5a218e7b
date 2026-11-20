import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Check, Rocket, Wallet, Users, Star, ArrowRight } from "lucide-react";
import { getCreatorSettings } from "@/lib/creator.functions";
import { SEOHead } from "@/components/SEOHead";
import { useAuthSession } from "@/hooks/use-auth-session";

const STEPS = [
  {
    icon: Users,
    title: "1. Join as a creator",
    body: "Sign up free, add your social handles and follower proof. Active immediately.",
  },
  {
    icon: Rocket,
    title: "2. Claim a task",
    body: "Browse live tasks from local businesses. Claim an open slot or apply with a pitch.",
  },
  {
    icon: Star,
    title: "3. Create & submit",
    body: "Make the content, add the paid-partnership label, and submit your post or video.",
  },
  {
    icon: Wallet,
    title: "4. Get paid",
    body: "On approval, your reward is credited. Withdraw by bank transfer or as Heapspark credit.",
  },
];

const EXAMPLE_TASKS = [
  { type: "UGC Video", platform: "Instagram Reel", reward: "Rs 1,500" },
  { type: "Post", platform: "Instagram Post", reward: "Rs 600" },
  { type: "Story", platform: "Instagram Story", reward: "Rs 300" },
];

const FAQS = [
  {
    q: "Who can join?",
    a: "Anyone 18 or over with social media accounts. You add your follower counts and a screenshot as proof; superadmin can add a Verified badge after checking.",
  },
  {
    q: "How much can I earn?",
    a: "Each task lists its reward upfront. Rewards depend on the task type, platform and your level. Higher levels unlock higher-paying tasks and see new tasks 24 hours earlier.",
  },
  {
    q: "When do I get paid?",
    a: "Rewards are credited on approval with a 3-day hold, then available to withdraw by bank transfer or as Heapspark credit (with a 10% bonus).",
  },
  {
    q: "Do I need to label paid content?",
    a: "Yes. Every paid post must show it is paid (#ad or the Paid partnership label). Submissions without the disclosure tick cannot be sent.",
  },
  {
    q: "Can I review the business on Heapspark?",
    a: "No. Tasks can never ask for a Heapspark review or star rating, and you cannot review a business whose task you claimed for 90 days.",
  },
];

export default function CreatorLanding() {
  const { data: settings } = useSuspenseQuery({
    queryKey: ["creator-settings"],
    queryFn: () => getCreatorSettings(),
  });
  const { user } = useAuthSession();
  const bonusPct = settings.creator_credit_bonus_pct ?? 10;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Heapspark Creators — Get paid to create for Mauritius' local businesses"
        description="Join Heapspark's creator platform. Get paid to make UGC videos, posts, reels and stories for local businesses across Mauritius."
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-5xl px-4 py-20 sm:px-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
            <Rocket className="w-4 h-4" /> Heapspark Creator Program
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
            Get paid to create for Mauritius' local businesses
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Make UGC videos, posts, reels and stories for restaurants, salons,
            garages and more. Pick tasks, create content, get paid.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/creator/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90"
            >
              Join as a creator <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/creator/terms"
              className="inline-flex items-center rounded-lg border border-border px-6 py-3 font-semibold hover:bg-muted"
            >
              Read the terms
            </Link>
          </div>
          {user && (
            <p className="mt-4 text-sm text-muted-foreground">
              Already a member?{" "}
              <Link
                to="/dashboard/creator"
                className="font-semibold text-primary hover:underline"
              >
                Go to your creator dashboard
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">
          How it works
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div
              key={s.title}
              className="rounded-xl border border-border bg-card p-6 text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <s.icon className="w-6 h-6" />
              </div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Example tasks */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">
            Example tasks & rewards
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {EXAMPLE_TASKS.map((t) => (
              <div
                key={t.type}
                className="rounded-xl border border-border bg-card p-6"
              >
                <p className="text-sm text-muted-foreground">{t.platform}</p>
                <p className="mt-1 text-lg font-semibold">{t.type}</p>
                <p className="mt-3 text-2xl font-bold text-primary">
                  {t.reward}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Rewards vary by task. Each task shows its reward upfront before you
            claim.
          </p>
        </div>
      </section>

      {/* Payout options */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">Payout options</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <Wallet className="mx-auto w-8 h-8 text-primary" />
            <h3 className="mt-3 font-semibold">Bank transfer</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Withdraw your available balance to your bank account. No minimum
              for creator earnings.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <Star className="mx-auto w-8 h-8 text-primary" />
            <h3 className="mt-3 font-semibold">
              Heapspark credit (+{bonusPct}%)
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Convert to credit and get a {bonusPct}% bonus on your creator
              earnings. Use it for any Heapspark product.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {FAQS.map((f) => (
              <div
                key={f.q}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="flex items-center gap-2 font-semibold">
                  <Check className="w-4 h-4 text-primary" /> {f.q}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Ready to start creating?
        </h2>
        <p className="mt-3 text-muted-foreground">
          Join free. Active immediately. Get paid for your content.
        </p>
        <Link
          to="/creator/signup"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground hover:opacity-90"
        >
          Join as a creator <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
