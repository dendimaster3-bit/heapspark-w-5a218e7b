import React from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import {
  CheckCircle2,
  LayoutTemplate,
  Filter,
  FileText,
  Users,
  Calendar,
  ClipboardList,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { SEOHead } from "@/components/SEOHead";

const HeapsparkAI = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SEOHead
        title="Heapspark AI - All-In-One Marketing & Sales Platform"
        description="The #1 All-In-One Marketing & Sales Platform for Entrepreneurs. Finally a software where you can run your entire business with ease in one place."
        canonical="/software/heapspark-ai"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Heapspark AI",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          offers: {
            "@type": "Offer",
            price: "1000",
            priceCurrency: "MUR",
          },
          description:
            "The #1 All-In-One Marketing & Sales Platform for Entrepreneurs. Finally a software where you can run your entire business with ease in one place.",
        }}
      />
      {/* Hero Section */}
      <section className="relative py-24 lg:py-32 overflow-hidden text-center px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
        <div className="container relative z-10 max-w-5xl mx-auto flex flex-col items-center">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            The #1 All-In-One Marketing & Sales Platform for Entrepreneurs
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mb-10">
            Finally a software where you can run your entire business with ease
            in one place.
          </p>
          <Button
            size="lg"
            className="h-14 px-10 text-lg rounded-full shadow-lg"
            asChild
          >
            <Link to="/contact">Get Started Now</Link>
          </Button>
          <p className="mt-4 text-sm text-muted-foreground">
            cancel anytime - no questions asked
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-muted/30 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need to Start & Scale,
              <br />
              in 1 Simple Platform
            </h2>
            <p className="text-xl text-muted-foreground">
              Here's everything you can do within Heapspark AI - and you can
              start today.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<LayoutTemplate className="h-10 w-10" />}
              title="Websites"
              desc="Create your website and instantly stand out with a professional design."
            />
            <FeatureCard
              icon={<Filter className="h-10 w-10" />}
              title="Sales Funnels"
              desc="Launch all your sales funnels with order forms and upsell pages etc."
            />
            <FeatureCard
              icon={<FileText className="h-10 w-10" />}
              title="Online blogs"
              desc="Publish blog posts that rank on Google to increase your site traffic."
            />
            <FeatureCard
              icon={<Users className="h-10 w-10" />}
              title="Pipelines & CRM"
              desc="Manage your leads and scale with predictability with the pipeline feature."
            />
            <FeatureCard
              icon={<Calendar className="h-10 w-10" />}
              title="Appointments"
              desc="Create your calendar, set your availability and start booking calls."
            />
            <FeatureCard
              icon={<ClipboardList className="h-10 w-10" />}
              title="Forms & Surveys"
              desc="Create your lead forms, applications, onboarding forms in 1 simple place."
            />
          </div>

          <div className="mt-16 text-center">
            <h3 className="text-3xl font-bold mb-8">Plus, much more!</h3>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-12 px-4">
        <div className="container max-w-5xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-r from-primary/90 to-primary p-10 md:p-16 flex flex-col md:flex-row items-center justify-between text-primary-foreground shadow-2xl">
            <div className="mb-8 md:mb-0 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Create your account now!
              </h2>
              <p className="text-primary-foreground/80 text-lg">
                Try it out for yourself and experience it today.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <Button
                size="lg"
                variant="secondary"
                className="h-14 px-10 text-lg rounded-full text-primary"
                asChild
              >
                <Link to="/contact">Get Started Now</Link>
              </Button>
              <p className="mt-3 text-sm text-primary-foreground/70">
                cancel anytime - no questions asked
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4 text-center">
        <div className="container max-w-5xl mx-auto">
          <p className="text-primary font-bold tracking-wider text-sm mb-4">
            JUST ONE PLAN
          </p>
          <h2 className="text-4xl md:text-5xl font-bold mb-16">
            Simple Pricing
          </h2>

          <div className="max-w-md mx-auto rounded-3xl border bg-card p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
            <h3 className="text-2xl font-bold mb-8">Premium plan</h3>

            <ul className="space-y-4 text-left mb-10">
              {[
                "Unlimited websites",
                "Unlimited funnels",
                "Unlimited automations",
                "Unlimited forms",
                "Unlimited surveys",
                "Unlimited calendars",
                "Unlimited pipelines",
                "Unlimited leads",
                "Unlimited courses",
                "A/B split testing",
                "And much more",
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mb-8">
              <div className="text-4xl font-extrabold text-primary mb-2">
                Rs 1000
                <span className="text-xl text-muted-foreground font-normal">
                  /m
                </span>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full h-14 text-lg rounded-full shadow-lg"
              asChild
            >
              <Link to="/contact">Get Started Now</Link>
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">
              (cancel anytime within your account)
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-4">
        <div className="container max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold tracking-wider text-sm mb-4">
              STILL GOT QUESTIONS?
            </p>
            <h2 className="text-4xl md:text-5xl font-bold">
              Frequently Asked Questions
            </h2>
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem
              value="item-1"
              className="bg-card px-6 rounded-xl border mb-4"
            >
              <AccordionTrigger className="text-left font-semibold hover:no-underline py-6">
                Why is Heapspark AI different than other funnel or website
                builders?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                At Heapspark AI we believe there's 3 things you need to be
                successful: The tools, the trainings and the proven templates.
                As someone who's been in this game for years, we've seen what
                works and what doesn't. Not only do we offer a great software
                where you can run your entire business in just 1 platform, but
                we're also able to support you with trainings and templates.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-2"
              className="bg-card px-6 rounded-xl border mb-4"
            >
              <AccordionTrigger className="text-left font-semibold hover:no-underline py-6">
                What do I get when I sign up?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                The moment you sign up, you get access to some of our best
                trainings, templates and tools that helps you actually make
                money with our software. You can run your entire business from
                one dashboard.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-4"
              className="bg-card px-6 rounded-xl border mb-4"
            >
              <AccordionTrigger className="text-left font-semibold hover:no-underline py-6">
                What if I get stuck or need help with something?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                We totally understand that tech can be an issue sometimes. Our
                support team is here to help whenever you need help with
                something. You can email us anytime at contact@heapspark.com.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-12 px-4 mb-12">
        <div className="container max-w-5xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-r from-primary/90 to-primary p-10 md:p-16 flex flex-col items-center text-center text-primary-foreground shadow-2xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to scale your business with ease?
            </h2>
            <p className="text-primary-foreground/80 text-xl mb-10">
              Try it out for yourself and experience it today.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="h-14 px-12 text-lg rounded-full text-primary shadow-xl"
              asChild
            >
              <Link to="/contact">Get Started Now</Link>
            </Button>
            <p className="mt-4 text-sm text-primary-foreground/70">
              cancel anytime - no questions asked
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) => (
  <div className="bg-card border rounded-2xl p-8 flex flex-col items-center text-center hover:shadow-xl transition-all duration-300">
    <div className="h-20 w-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-2xl font-bold mb-3">{title}</h3>
    <p className="text-muted-foreground">{desc}</p>
  </div>
);

export default HeapsparkAI;
