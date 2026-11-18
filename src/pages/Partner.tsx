import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PartnerApplicationModal } from "@/components/partner/PartnerApplicationModal";
import { BarterModal } from "@/components/partner/BarterModal";
import { useQuery } from "@tanstack/react-query";
import { getPartnerProgramOverview } from "@/lib/partner.functions";
import type { PartnerSlotItem } from "@/lib/partner.types";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Handshake,
  MessageCircle,
  Pin,
  Megaphone,
  Globe,
  Users,
  FileText,
  Smartphone,
  Star,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const FAQS = [
  {
    q: "What exactly do I get for Rs 5,000 a month?",
    a: "You become the exclusive Heapspark Partner in your subcategory: pinned first on your subcategory page and in search, a Heapspark Partner label, a sponsor banner on every profile in your subcategory, your logo in our homepage Partners strip, Rs 2,500/month of managed Facebook & Instagram ads, 4 posts a month on Heapspark's channels, a managed WhatsApp/Telegram community, a Partner spotlight article, a 5-page Smart Website with the setup fee waived, Blaze membership included, 2 NFC/QR review stands, a monthly report and priority WhatsApp support.",
  },
  {
    q: "How is this different from a Blaze membership?",
    a: "Blaze gives you unlimited features on Heapspark. The Partner Program adds exclusivity — you are the only partner in your subcategory — plus a managed ad budget, social posts, a community, a Smart Website and review stands. Blaze is included in your partnership, so you get everything Blaze offers plus the partner benefits.",
  },
  {
    q: "Can more than one business be a partner in the same subcategory?",
    a: "No. Only one business can hold the partner slot for a given subcategory at a time. Once a slot is taken, other businesses can join the waitlist and are notified if the slot becomes available.",
  },
  {
    q: "What happens if I stop paying?",
    a: "If your payment is overdue for more than 30 days, your slot is released and the first business on the waitlist gets priority to claim it. You keep your reviews and listing, but you lose the partner benefits.",
  },
  {
    q: "What is a barter partner?",
    a: "A barter partner trades products or services instead of paying cash. We agree on a fair value, and every time you deliver, the agreed value is added to your Heapspark credit balance, which pays for Heapspark products. There is no limit on barter partners.",
  },
  {
    q: "How long does approval take?",
    a: "From application to live in 14 days. Once you claim an available slot, it is marked Under Review immediately. We review your application, and if approved, we send you a payment link. Your slot goes live as soon as the first payment is made.",
  },
  {
    q: "Can I suggest a subcategory that is not listed?",
    a: "Yes. Use the Suggest a subcategory link in the Find your slot section. If approved, we create the subcategory and its slot, and you get first claim on it.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Claim your slot",
    desc: "Pick an available subcategory and submit your application. The slot is marked Under Review instantly.",
  },
  {
    num: "02",
    title: "We review & approve",
    desc: "Our team reviews your application within 2 working days and sends a payment link on approval.",
  },
  {
    num: "03",
    title: "Pay & go live",
    desc: "Complete your first Rs 5,000 payment. Your slot goes live and partner benefits activate immediately.",
  },
  {
    num: "04",
    title: "Grow with Heapspark",
    desc: "We run your ads, post on social, manage your community and send a monthly report. Renew monthly.",
  },
];

const BARTER_STEPS = [
  {
    title: "Propose what you offer",
    desc: "Tell us what your business can provide — products, services, vouchers — and an estimated value.",
  },
  {
    title: "We agree on terms",
    desc: "We agree on the value and how often you deliver. No cash changes hands.",
  },
  {
    title: "Deliver & earn credit",
    desc: "Each time you deliver, we confirm it and add the agreed value to your Heapspark credit balance.",
  },
];

const BARTER_EXAMPLES = [
  "Photography sessions for our marketing",
  "Acrylic QR review stands for our members",
  "Catering for Heapspark events",
  "Print & design for our collateral",
];

export default function Partner() {
  const { data, isLoading } = useQuery({
    queryKey: ["partner-overview"],
    queryFn: () => getPartnerProgramOverview(),
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [appOpen, setAppOpen] = useState(false);
  const [appSlot, setAppSlot] = useState<PartnerSlotItem | null>(null);
  const [appCategoryName, setAppCategoryName] = useState("");
  const [isNewSubcat, setIsNewSubcat] = useState(false);
  const [barterOpen, setBarterOpen] = useState(false);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const categories = data?.categories ?? [];
  const activeCategory =
    categories.find((c) => c.category_slug === selectedCategory) ||
    categories[0];

  const openClaim = (slot: PartnerSlotItem, categoryName: string) => {
    setAppSlot(slot);
    setAppCategoryName(categoryName);
    setIsNewSubcat(false);
    setAppOpen(true);
  };

  const openWaitlist = (slot: PartnerSlotItem, categoryName: string) => {
    setAppSlot(slot);
    setAppCategoryName(categoryName);
    setIsNewSubcat(false);
    setAppOpen(true);
  };

  const openSuggest = (categorySlug: string, categoryName: string) => {
    setAppSlot(null);
    setAppCategoryName(categoryName);
    setIsNewSubcat(true);
    setAppOpen(true);
  };

  const totalSlots = data?.total_slots ?? 0;
  const takenSlots = data?.taken_slots ?? 0;
  const availableSlots = data?.available_slots ?? 0;
  const price = data?.partner_price_rs ?? 5000;
  const adBudget = data?.partner_ad_budget_rs ?? 2500;
  const barterCount = data?.barter_partners_count ?? 0;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SEOHead
        title="Heapspark Partner Program — Own Your Category"
        description="Become the exclusive Heapspark Partner in your subcategory for Rs 5,000/month. Get managed ads, social posts, a Smart Website, Blaze membership, review stands and more. Or propose a barter deal."
        canonical="/partner"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      {/* HERO */}
      <section className="relative overflow-hidden border-b bg-zinc-950 text-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="container px-4 max-w-6xl mx-auto relative z-10 py-20 md:py-28">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-400 mb-6">
                <Crown className="w-3.5 h-3.5" /> Heapspark Partner Program
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5">
                Own your category on Heapspark
              </h1>
              <p className="text-lg text-zinc-300 mb-8 max-w-md">
                Be the one business customers see first in your subcategory —
                with managed ads, social posts, a Smart Website and a community,
                all in one partnership.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold h-12 px-7"
                  onClick={() => scrollTo("find-slot")}
                >
                  Find your slot <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-7 border-zinc-700 text-white hover:bg-zinc-900 hover:text-white"
                  onClick={() => scrollTo("barter")}
                >
                  <Handshake className="w-4 h-4 mr-2" /> Barter with us
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-7 border-zinc-700 text-white hover:bg-zinc-900 hover:text-white"
                  asChild
                >
                  <a
                    href="https://wa.me/23058957813"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp us
                  </a>
                </Button>
              </div>
            </div>

            {/* Price card */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-5xl font-extrabold text-orange-500">
                  Rs {price.toLocaleString()}
                </span>
                <span className="text-zinc-400">/ month</span>
              </div>
              <p className="text-sm text-zinc-400 mb-6">
                Over Rs 6,500 a month of Heapspark services at list price
              </p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-white">
                    {totalSlots}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">Total slots</p>
                </div>
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-orange-500">
                    {takenSlots}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">Taken</p>
                </div>
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-green-500">
                    {availableSlots}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">Available</p>
                </div>
              </div>
              <Button
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold h-12"
                onClick={() => scrollTo("find-slot")}
              >
                Find your slot <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT YOU GET — 3 cards */}
      <section className="py-20 md:py-24">
        <div className="container px-4 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              What Rs {price.toLocaleString()} a month gets you
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Be the one */}
            <div className="bg-card border rounded-2xl p-7">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-5">
                <Pin className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-4">Be the one</h3>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Only partner in your subcategory
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Pinned first on your subcategory page & search
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Labelled "Heapspark Partner"
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Sponsor banner on every profile in your subcategory
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Logo in the homepage Partners strip
                </li>
              </ul>
            </div>

            {/* Get customers */}
            <div className="bg-card border rounded-2xl p-7">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-5">
                <Megaphone className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-4">Get customers</h3>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Rs {adBudget.toLocaleString()}/month ad budget on Facebook &
                  Instagram
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  4 posts a month on Heapspark's channels
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Your own managed WhatsApp or Telegram community
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  A Partner spotlight article
                </li>
              </ul>
            </div>

            {/* Look the part */}
            <div className="bg-card border rounded-2xl p-7">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-5">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-4">Look the part</h3>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  5-page Smart Website (Rs 5,000 setup fee waived)
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Blaze membership included
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  2 NFC/QR review stands
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Monthly report
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  Priority WhatsApp support
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE TABLE */}
      <section className="py-20 md:py-24 bg-muted/30 border-y">
        <div className="container px-4 max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              The value, at list price
            </h2>
          </div>
          <div className="bg-card border rounded-3xl p-8 md:p-10 shadow-lg">
            <div className="space-y-3 mb-8">
              {[
                { label: "Blaze membership", value: "Rs 1,500/mo" },
                { label: "5-page Smart Website", value: "Rs 3,000/mo" },
                {
                  label: `Ad budget (Facebook & Instagram)`,
                  value: `Rs ${adBudget.toLocaleString()}/mo`,
                },
                { label: "Category Spot", value: "Rs 6,500+/mo" },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between border-b border-border pb-3 last:border-0"
                >
                  <span className="text-sm text-muted-foreground">
                    {row.label}
                  </span>
                  <span className="text-sm font-semibold">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <div className="text-center">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-1">
                  Total at list price
                </p>
                <p className="text-3xl font-extrabold">Rs 6,500+/mo</p>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-1">
                  You pay
                </p>
                <p className="text-3xl font-extrabold text-orange-500">
                  Rs {price.toLocaleString()}
                </p>
              </div>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-6">
              Ad results depend on your offer, audience and market. We report
              every rupee spent.
            </p>
          </div>
        </div>
      </section>

      {/* FIND YOUR SLOT */}
      <section id="find-slot" className="py-20 md:py-24 scroll-mt-20">
        <div className="container px-4 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Find your slot
            </h2>
            <p className="text-muted-foreground">
              Pick a category to see every subcategory and its live status.
            </p>
          </div>

          {isLoading ? (
            <div className="text-center text-muted-foreground py-12">
              Loading slots…
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {/* Category list */}
              <div className="md:col-span-1 space-y-1 max-h-[520px] overflow-y-auto border rounded-2xl p-3 bg-card">
                {categories.map((c) => {
                  const active =
                    c.category_slug === activeCategory?.category_slug;
                  return (
                    <button
                      key={c.category_id}
                      onClick={() => setSelectedCategory(c.category_slug)}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-left transition-colors ${
                        active
                          ? "bg-orange-500/10 text-orange-600 font-semibold"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <span className="text-sm">{c.category_name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          c.available_count > 0
                            ? "bg-green-500/10 text-green-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {c.available_count} free
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subcategory slots */}
              <div className="md:col-span-2 space-y-2 max-h-[520px] overflow-y-auto">
                {activeCategory?.slots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between border rounded-xl p-4 bg-card"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {slot.subcategory_name}
                      </p>
                      {slot.status === "taken" && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Taken by {slot.partner_business_name || "a partner"}
                        </p>
                      )}
                      {slot.status === "under_review" && (
                        <p className="text-xs text-amber-600 mt-0.5">
                          Under review
                        </p>
                      )}
                      {slot.status === "available" && (
                        <p className="text-xs text-green-600 mt-0.5">
                          Available
                        </p>
                      )}
                    </div>
                    {slot.status === "available" && (
                      <Button
                        size="sm"
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                        onClick={() =>
                          openClaim(slot, activeCategory.category_name)
                        }
                      >
                        Claim this slot
                      </Button>
                    )}
                    {slot.status === "under_review" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openWaitlist(slot, activeCategory.category_name)
                        }
                      >
                        Join waitlist
                      </Button>
                    )}
                    {slot.status === "taken" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openWaitlist(slot, activeCategory.category_name)
                        }
                      >
                        Join waitlist
                      </Button>
                    )}
                  </div>
                ))}
                {activeCategory && (
                  <button
                    onClick={() =>
                      openSuggest(
                        activeCategory.category_slug,
                        activeCategory.category_name,
                      )
                    }
                    className="w-full text-sm text-orange-600 hover:underline text-left px-4 py-2"
                  >
                    + Suggest a subcategory
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FROM APPLICATION TO LIVE */}
      <section className="py-20 md:py-24 bg-muted/30 border-y">
        <div className="container px-4 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              From application to live in 14 days
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.num} className="text-center">
                <div className="text-4xl font-extrabold text-orange-500/30 mb-2">
                  {s.num}
                </div>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BARTER PARTNERS */}
      <section id="barter" className="py-20 md:py-24 scroll-mt-20">
        <div className="container px-4 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-600 mb-4">
              <Handshake className="w-3.5 h-3.5" /> Barter Partners · Unlimited
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Trade value, not cash
            </h2>
            <p className="text-muted-foreground">
              No budget for a partnership? Offer your products or services
              instead. We agree on a fair value, and every delivery becomes
              Heapspark credit.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-10">
            {BARTER_STEPS.map((s, i) => (
              <div key={s.title} className="bg-card border rounded-2xl p-6">
                <span className="inline-flex w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold items-center justify-center mb-4">
                  {i + 1}
                </span>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-card border rounded-2xl p-6 mb-10">
            <h3 className="font-bold mb-4">Examples of what we trade for</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {BARTER_EXAMPLES.map((ex) => (
                <div key={ex} className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                  {ex}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="text-center">
              <p className="text-3xl font-extrabold text-orange-500">
                {barterCount}
              </p>
              <p className="text-sm text-muted-foreground">Barter partners</p>
            </div>
            <Button
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold h-12 px-8"
              onClick={() => setBarterOpen(true)}
            >
              <Handshake className="w-4 h-4 mr-2" /> Propose a barter deal
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24 bg-muted/30 border-y">
        <div className="container px-4 max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Frequently Asked Questions
            </h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {FAQS.map((f, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="bg-card border rounded-lg px-6"
              >
                <AccordionTrigger className="text-left font-semibold py-4 hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CLOSING BAND */}
      <section className="py-20 md:py-24 bg-orange-500 text-white">
        <div className="container px-4 max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Own your category. Grow with Heapspark.
          </h2>
          <p className="text-white/90 mb-8">
            Secure your slot today or propose a barter deal — no cash needed.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="h-12 px-8 font-semibold"
              onClick={() => scrollTo("find-slot")}
            >
              Find your slot <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              size="lg"
              className="h-12 px-8 font-semibold bg-white text-orange-600 hover:bg-white/90"
              onClick={() => setBarterOpen(true)}
            >
              <Handshake className="w-4 h-4 mr-2" /> Propose a barter deal
            </Button>
          </div>
        </div>
      </section>

      <PartnerApplicationModal
        open={appOpen}
        onOpenChange={setAppOpen}
        slot={appSlot}
        categorySlug={activeCategory?.category_slug}
        categoryName={appCategoryName}
        isNewSubcategory={isNewSubcat}
      />
      <BarterModal open={barterOpen} onOpenChange={setBarterOpen} />
    </div>
  );
}
