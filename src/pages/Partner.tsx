import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FoundingPartnerForm } from "@/components/partner/FoundingPartnerForm";
import {
  BENEFITS,
  STEPS,
  COMMUNITY_STEPS,
  COMMUNITY_ITEMS,
  AUDIENCE_ITEMS,
  OFFER_ITEMS,
  VALUE_ITEMS,
  FAQS,
  Crown,
  UsersIcon,
  Handshake,
} from "@/data/foundingPartner";
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  MessageCircle,
} from "lucide-react";

export default function Partner() {
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SEOHead
        title="Become a Heapspark Founding Partner"
        description="Become the exclusive Heapspark Founding Partner in your business category in Mauritius. Get a Smart Website, dedicated community, paid advertising allocation and ongoing visibility for Rs 5,000/month."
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
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-background to-background" />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="container px-4 max-w-5xl mx-auto relative z-10 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary mb-8">
            <Crown className="w-3.5 h-3.5" /> Heapspark Founding Partner
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            Become a Heapspark{" "}
            <span className="text-primary">Founding Partner</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-4 max-w-2xl mx-auto">
            Put your business at the heart of Mauritius' growing digital
            business network.
          </p>
          <p className="text-base text-muted-foreground/80 max-w-2xl mx-auto mb-10">
            Become the exclusive Heapspark Founding Partner in your business
            category and receive a professional digital presence, community
            building, promotion and ongoing visibility for your business.
          </p>

          <div className="inline-flex flex-col items-center mb-8">
            <div className="flex items-baseline gap-2">
              <span className="text-5xl md:text-6xl font-extrabold text-primary">
                Rs 5,000
              </span>
              <span className="text-lg text-muted-foreground">/ month</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Limited Founding Partner availability by business category.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="text-base h-14 px-8"
              onClick={() => scrollTo("apply")}
            >
              Become a Founding Partner <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-base h-14 px-8"
              onClick={() => scrollTo("contact")}
            >
              Talk to Us
            </Button>
          </div>
        </div>
      </section>

      {/* VALUE STRIP */}
      <section className="border-b bg-secondary/40">
        <div className="container px-4 max-w-5xl mx-auto py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                Founding Partner
              </span>
              <span className="text-2xl font-extrabold text-primary">
                Rs 5,000 / month
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 md:border-x border-border">
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                Paid Advertising
              </span>
              <span className="text-2xl font-extrabold text-primary">
                Rs 2,500 / month
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                Your Fee
              </span>
              <span className="text-2xl font-extrabold text-primary">
                50% → Ads
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* WHY BECOME A FOUNDING PARTNER */}
      <section className="py-20 md:py-24">
        <div className="container px-4 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              More Than a Business Listing
            </h2>
            <p className="text-muted-foreground">
              Heapspark Founding Partners receive a complete combination of
              digital presence, promotion, community building and business
              tools.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map((b) => (
              <div
                key={b.title}
                className="bg-card border rounded-2xl p-6 hover:border-primary/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <b.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">{b.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {b.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 md:py-24 bg-muted/30 border-y">
        <div className="container px-4 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Your Partnership, Put to Work
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((s) => (
              <div key={s.num} className="text-center">
                <div className="text-5xl font-extrabold text-primary/20 mb-2">
                  {s.num}
                </div>
                <h3 className="font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* THE VALUE */}
      <section className="py-20 md:py-24">
        <div className="container px-4 max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              One Partnership. Multiple Benefits.
            </h2>
          </div>
          <div className="bg-card border rounded-3xl p-8 md:p-12 shadow-lg">
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 mb-10">
              <div className="text-center">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-1">
                  You Pay
                </p>
                <p className="text-4xl font-extrabold text-primary">Rs 5,000</p>
                <p className="text-sm text-muted-foreground">/ month</p>
              </div>
              <ArrowRight className="w-8 h-8 text-muted-foreground hidden md:block rotate-90 md:rotate-0" />
              <div className="text-center">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-1">
                  Dedicated Ad Budget
                </p>
                <p className="text-4xl font-extrabold text-primary">Rs 2,500</p>
                <p className="text-sm text-muted-foreground">
                  paid advertising
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
              {VALUE_ITEMS.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HEAPSPARK COMMUNITY */}
      <section className="py-20 md:py-24 bg-muted/30 border-y">
        <div className="container px-4 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Turn Your Audience Into a Community
            </h2>
            <p className="text-muted-foreground">
              Social media helps people discover your business. A community
              gives you a direct channel to stay connected with them. Heapspark
              helps you create and manage a dedicated WhatsApp Community,
              WhatsApp Channel or Telegram Channel for your business.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {COMMUNITY_STEPS.map((s, i) => (
              <div
                key={s.label}
                className="bg-card border rounded-2xl p-5 text-center relative"
              >
                <span className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <UsersIcon className="w-6 h-6 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-sm mb-1">{s.label}</h3>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10">
            {COMMUNITY_ITEMS.map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Button size="lg" onClick={() => scrollTo("apply")}>
              Build My Community <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* WHO IS IT FOR */}
      <section className="py-20 md:py-24">
        <div className="container px-4 max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Built for Businesses Ready to Grow
            </h2>
            <p className="text-muted-foreground">
              The Founding Partner program is designed for businesses in
              Mauritius that want to:
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {AUDIENCE_ITEMS.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 bg-card border rounded-xl p-4"
              >
                <Handshake className="w-5 h-5 text-primary shrink-0" />
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDING PARTNER OFFER CARD */}
      <section className="py-20 md:py-24 bg-muted/30 border-y">
        <div className="container px-4 max-w-2xl mx-auto">
          <div className="bg-card border-2 border-primary/40 rounded-3xl p-8 md:p-10 shadow-xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-1.5 text-xs font-bold mb-6">
              <Crown className="w-3.5 h-3.5" /> Heapspark Founding Partner
            </div>
            <p className="text-5xl font-extrabold text-primary mb-2">
              Rs 5,000
              <span className="text-lg font-normal text-muted-foreground">
                {" "}
                / month
              </span>
            </p>
            <div className="my-8 space-y-3 text-left max-w-sm mx-auto">
              {OFFER_ITEMS.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <Button
              size="lg"
              className="w-full h-14 text-base"
              onClick={() => scrollTo("apply")}
            >
              Become a Founding Partner <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* LIMITED AVAILABILITY */}
      <section className="py-20 md:py-24">
        <div className="container px-4 max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary mb-6">
            <Sparkles className="w-3.5 h-3.5" /> Limited Availability
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Your Category. Your Position.
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Heapspark limits Founding Partner availability by business category.
            Once a Founding Partner is established for a specific category, that
            category may no longer be available to another Founding Partner.
          </p>
          <Button size="lg" variant="outline" onClick={() => scrollTo("apply")}>
            Check Availability <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* APPLICATION FORM */}
      <section
        id="apply"
        className="py-20 md:py-24 bg-muted/30 border-y scroll-mt-20"
      >
        <div className="container px-4 max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Apply to Become a Founding Partner
            </h2>
            <p className="text-muted-foreground">
              Tell us about your business. Our team will confirm category
              availability and contact you shortly.
            </p>
          </div>
          <FoundingPartnerForm />
        </div>
      </section>

      {/* TALK TO US */}
      <section id="contact" className="py-20 md:py-24">
        <div className="container px-4 max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Have Questions? Let's Talk.
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Want to understand how the Founding Partner program fits your
            business? Reach out and our team will walk you through it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" asChild>
              <a
                href="https://wa.me/23058957813"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp Us
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="mailto:contact@heapspark.com">Email Us</a>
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

      {/* FINAL CTA */}
      <section className="py-20 md:py-24 bg-primary text-primary-foreground">
        <div className="container px-4 max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Become a Founding Partner?
          </h2>
          <p className="text-primary-foreground/90 mb-8">
            Secure your category and put your partnership to work.
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => scrollTo("apply")}
          >
            Become a Founding Partner <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* Mobile sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur border-t md:hidden z-40">
        <Button
          className="w-full font-bold text-base h-14 shadow-lg"
          onClick={() => scrollTo("apply")}
        >
          Become a Founding Partner
        </Button>
      </div>
    </div>
  );
}
