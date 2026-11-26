import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CheckCircle2,
  Clock,
  Globe,
  Smartphone,
  Star,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { getBfcmStatusFn, submitBfcmClaimFn } from "@/lib/bfcm.functions";

export const Route = createFileRoute("/black-friday")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["bfcm-status"],
      queryFn: () => getBfcmStatusFn(),
      staleTime: 1000 * 30,
    });
  },
  head: () => ({
    meta: [
      { title: "Black Friday / Cyber Monday — Free Smart Website | Heapspark" },
      {
        name: "description",
        content:
          "BFCM offer: Free Smart Website + Heapspark listing + review stand. Pay only Rs 3,000/year for hosting, domain & maintenance. Only 100 businesses. 27–30 November.",
      },
      {
        property: "og:title",
        content: "Black Friday / Cyber Monday — Free Smart Website | Heapspark",
      },
      {
        property: "og:description",
        content:
          "Free Smart Website + listing + review stand. Only Rs 3,000/year. 100 spots only. 27–30 November.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BfcmPage,
});

function useCountdown(target: string) {
  const [remaining, setRemaining] = useState(() => calcRemaining(target));
  useEffect(() => {
    const t = setInterval(() => setRemaining(calcRemaining(target)), 1000);
    return () => clearInterval(t);
  }, [target]);
  return remaining;
}

function calcRemaining(target: string) {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, done: true };
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
    done: false,
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function BfcmPage() {
  const queryClient = useQueryClient();
  const fetchStatus = useServerFn(getBfcmStatusFn);
  const submitClaim = useServerFn(submitBfcmClaimFn);
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const { data: status } = useQuery({
    queryKey: ["bfcm-status"],
    queryFn: () => fetchStatus(),
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 30,
  });

  // Pre-fill referral code from the hs_ref cookie (set by /r/CODE links)
  useEffect(() => {
    try {
      const match = document.cookie.match(/(?:^|;\s*)hs_ref=([^;]+)/);
      if (match && match[1]) setReferralCode(decodeURIComponent(match[1]));
    } catch {
      /* cookie may be unavailable in sandboxed iframe */
    }
  }, []);

  const countdown = useCountdown(status?.end ?? "2026-11-30T23:59:59+04:00");

  const claimed = status?.claimed ?? 0;
  const total = status?.total ?? 100;
  const remaining = status?.remaining ?? 100;
  const soldOut = status?.soldOut ?? false;
  const pct = Math.min((claimed / total) * 100, 100);

  const mutation = useMutation({
    mutationFn: () =>
      submitClaim({
        data: {
          business_name: businessName,
          email,
          whatsapp: whatsapp || undefined,
          referral_code: referralCode || undefined,
        },
      }),
    onSuccess: (res) => {
      if (res.ok) {
        setSubmitted(true);
        toast.success("Offer claimed! We'll be in touch.");
        queryClient.invalidateQueries({ queryKey: ["bfcm-status"] });
      } else {
        toast.error(res.error ?? "Something went wrong.");
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const scrollToForm = () =>
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-white">
      <SEOHead
        title="Black Friday / Cyber Monday — Free Smart Website | Heapspark"
        description="BFCM offer: Free Smart Website + Heapspark listing + review stand. Pay only Rs 3,000/year. 100 spots only. 27–30 November."
        canonical="/black-friday"
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0f00] via-[#0b0c0e] to-[#0b0c0e]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, #fc6602 0%, transparent 50%), radial-gradient(circle at 70% 60%, #ff3d00 0%, transparent 45%)",
          }}
        />
        <div className="relative container max-w-5xl px-4 md:px-6 py-16 md:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fc6602]/15 border border-[#fc6602]/40 text-[#fc6602] text-sm font-bold uppercase tracking-wider mb-6">
            <Zap className="w-4 h-4" />
            Black Friday · Cyber Monday
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Free Smart Website
            <br />
            <span className="text-[#fc6602]">for 100 Mauritian businesses</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 mt-6 max-w-2xl mx-auto">
            Smart Website + listing on Heapspark + review stand.{" "}
            <span className="text-white font-semibold">Free to build.</span> Pay
            only <span className="text-[#fc6602] font-bold">Rs 3,000/year</span>{" "}
            for hosting, domain &amp; maintenance.
          </p>

          {/* Countdown */}
          <div className="mt-10 inline-flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium uppercase tracking-wider">
              <Clock className="w-4 h-4" />
              {countdown.done ? "Offer closed" : "Offer ends in"}
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {[
                { label: "Days", value: countdown.d },
                { label: "Hours", value: countdown.h },
                { label: "Mins", value: countdown.m },
                { label: "Secs", value: countdown.s },
              ].map((u) => (
                <div
                  key={u.label}
                  className="bg-[#121418] border border-zinc-800 rounded-xl px-3 py-2 sm:px-4 sm:py-3 min-w-[64px] sm:min-w-[80px]"
                >
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#fc6602] tabular-nums">
                    {pad(u.value)}
                  </div>
                  <div className="text-[10px] sm:text-xs text-zinc-500 uppercase tracking-wider mt-0.5">
                    {u.label}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              27 November – 30 November 2026
            </p>
          </div>

          {/* Spots progress */}
          <div className="mt-10 max-w-md mx-auto">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-zinc-400 font-medium">
                {claimed} of {total} claimed
              </span>
              <span
                className={`font-bold ${remaining <= 10 ? "text-red-400" : "text-[#fc6602]"}`}
              >
                {remaining} spots left
              </span>
            </div>
            <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#fc6602] to-[#ff3d00] rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <Button
            onClick={scrollToForm}
            disabled={soldOut}
            className="mt-8 bg-[#fc6602] hover:bg-[#e05a02] text-white font-bold text-lg px-8 py-6 rounded-xl shadow-lg shadow-[#fc6602]/20 disabled:opacity-50"
          >
            {soldOut ? "Sold out" : "Claim your spot now"}
          </Button>
        </div>
      </section>

      {/* What's included */}
      <section className="container max-w-5xl px-4 md:px-6 py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">
          What you get
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: <Globe className="w-6 h-6" />,
              title: "Smart Website",
              desc: "Unlimited-page fast business website built for you. No ecommerce.",
            },
            {
              icon: <Star className="w-6 h-6" />,
              title: "Heapspark Listing",
              desc: "Listed on Heapspark platform. Verified profile on Mauritius' local business directory.",
            },
            {
              icon: <Smartphone className="w-6 h-6" />,
              title: "Review Stand",
              desc: "NFC/QR review stand so customers leave reviews with one tap.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-[#121418] border border-zinc-800 rounded-2xl p-6 hover:border-[#fc6602]/50 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-[#fc6602]/15 border border-[#fc6602]/30 text-[#fc6602] flex items-center justify-center mb-4">
                {item.icon}
              </div>
              <h3 className="text-lg font-bold mb-2">{item.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Eligible Niches / Categories */}
        <div className="mt-12 bg-[#121418] border border-zinc-800 rounded-2xl p-6 sm:p-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <span className="inline-block text-[#fc6602] text-xs font-bold uppercase tracking-wider mb-1">
              Who can apply
            </span>
            <h3 className="text-xl sm:text-2xl font-bold">
              All 16 Eligible Niches &amp; Categories
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Open to any local service or retail business across Mauritius (no
              ecommerce websites).
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
            {[
              "Restaurants & Food",
              "Beauty & Wellness",
              "Automotive",
              "Home Services",
              "Construction & Trades",
              "Health & Medical",
              "Professional Services",
              "Shopping & Retail",
              "Fitness & Sports",
              "Hotels & Accommodation",
              "Tourism & Activities",
              "Education & Training",
              "Technology",
              "Real Estate",
              "Financial Services",
              "Events & Entertainment",
            ].map((niche) => (
              <div
                key={niche}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#0b0c0e] border border-zinc-800/80 text-xs sm:text-sm text-zinc-200"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#fc6602] shrink-0" />
                <span className="truncate">{niche}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 bg-[#121418] border border-zinc-800 rounded-2xl p-6 text-center">
          <p className="text-zinc-400">
            <span className="text-white font-semibold">Total value:</span> Smart
            Website setup + listing + review stand
          </p>
          <p className="text-2xl font-extrabold text-[#fc6602] mt-2">
            Free to build · Rs 3,000/year only
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Hosting, domain &amp; maintenance included. No ecommerce websites.
          </p>
        </div>
      </section>

      {/* Claim form */}
      <section
        ref={formRef}
        className="container max-w-lg px-4 md:px-6 py-16 scroll-mt-24"
      >
        <div className="bg-[#121418] border border-zinc-800 rounded-2xl p-8">
          {soldOut ? (
            <div className="text-center py-8">
              <h2 className="text-2xl font-bold mb-2">All spots claimed</h2>
              <p className="text-zinc-400">
                All 100 BFCM spots have been taken. Follow us for the next
                offer.
              </p>
            </div>
          ) : submitted ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-14 h-14 text-[#fc6602] mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">You're in!</h2>
              <p className="text-zinc-400">
                We've reserved your BFCM spot for{" "}
                <span className="text-white font-semibold">{businessName}</span>
                . We'll contact you at{" "}
                <span className="text-white font-semibold">{email}</span> to get
                started.
              </p>
              <p className="text-xs text-zinc-500 mt-4">
                {remaining - 1} spots remaining.
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-1">Claim your BFCM offer</h2>
              <p className="text-sm text-zinc-400 mb-6">
                Only {remaining} of {total} spots left. Fill this to lock yours
                in.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutation.mutate();
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="bfcm-name">Business name</Label>
                  <Input
                    id="bfcm-name"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Le Jardin Café"
                    className="bg-[#0b0c0e] border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bfcm-email">Email</Label>
                  <Input
                    id="bfcm-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@business.com"
                    className="bg-[#0b0c0e] border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bfcm-wa">
                    WhatsApp number{" "}
                    <span className="text-zinc-500 font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="bfcm-wa"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+230 5xxx xxxx"
                    className="bg-[#0b0c0e] border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bfcm-ref">
                    Referral code{" "}
                    <span className="text-zinc-500 font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="bfcm-ref"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="e.g. PRIYA482"
                    className="bg-[#0b0c0e] border-zinc-700"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full bg-[#fc6602] hover:bg-[#e05a02] text-white font-bold py-6 text-lg rounded-xl"
                >
                  {mutation.isPending ? "Claiming…" : "Claim my free website"}
                </Button>
                <p className="text-xs text-zinc-500 text-center">
                  One claim per business. We'll contact you to build your site.
                </p>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default BfcmPage;
