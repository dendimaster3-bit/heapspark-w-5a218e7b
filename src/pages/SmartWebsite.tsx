import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { FormPopup, type FormPopupConfig } from "@/components/FormPopup";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";

const smartWebsiteFormConfig: FormPopupConfig = {
  formType: "smart_website",
  title: "Get Your Smart Website",
  description: "Fill out the form below and we'll get you online in days.",
  thankYouMessage:
    "We've received your Smart Website request. We'll contact you within 2 working days to get started.",
  fields: [
    {
      name: "business_name",
      label: "Business Name",
      required: true,
      placeholder: "Your business name",
    },
    {
      name: "contact_name",
      label: "Full Name",
      required: true,
      placeholder: "John Doe",
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      required: true,
      placeholder: "john@example.com",
    },
    {
      name: "phone",
      label: "Mobile/WhatsApp Number",
      type: "tel",
      required: true,
      placeholder: "+230 XXXX XXXX",
    },
    {
      name: "website_url",
      label: "Current Website (if any)",
      type: "text",
      required: false,
      placeholder: "https://yourcurrentsite.com",
    },
    {
      name: "goals",
      label: "What do you want your website to do?",
      type: "textarea",
      required: false,
      placeholder: "e.g. showcase services, take bookings, sell online…",
    },
    {
      name: "understand",
      label:
        "I understand the Smart Website is Rs 5,000/year with free setup, domain, hosting & maintenance included.",
      type: "select",
      required: true,
      options: [{ value: "yes", label: "Yes, I understand" }],
    },
  ],
};

export default function SmartWebsite() {
  const [open, setOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const { user } = useAuthSession();

  function handleGetStarted() {
    if (!user) {
      setOpen(true);
      return;
    }
    setFormOpen(true);
  }

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead
        title="Smart Website — Rs 5,000/year, free setup, unlimited pages"
        description="Smart Website for your Mauritius business: unlimited pages, domain, hosting & maintenance included. Free setup, Rs 5,000 per year."
        canonical="/offer/smart-website"
      />

      {/* Hero Section */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-yellow-400 uppercase">
              Smart Website
            </h1>
            <p className="text-xl md:text-2xl font-medium">
              Unlimited pages. Domain, hosting &amp; maintenance included.
            </p>
            <div className="inline-flex flex-col items-center gap-1 rounded-2xl border border-white/20 bg-white/10 px-8 py-5">
              <span className="text-4xl font-extrabold">Rs 5,000</span>
              <span className="text-sm font-medium opacity-90">
                /year · Free setup
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 bg-background">
        <div className="container px-4 md:px-6 max-w-4xl mx-auto space-y-8">
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p>
              Establishing your digital identity starts with a foundational
              piece: your website. It functions as the virtual counterpart to
              the physical business space you know and recognize, and because of
              that, creating a powerful initial impact on your audience is as
              essential as it is in the tangible world. Embracing this
              fundamental concept, our expertise lies in fashioning
              aesthetically pleasing, high-functioning websites tailored to not
              just draw the attention of those who visit but also to captivate
              and immerse them in a meaningful interaction. Our intention is to
              foster a connection that propels them towards actions that
              culminate in successful conversions.
            </p>
            <p>
              We offer a suite of detailed design services that integrate a
              plethora of elements carefully chosen and skillfully combined,
              aiming to provide an outstanding and seamless user experience on
              your website. Whether it's through the careful curation of visual
              content, the strategic structuring of user interfaces, or the
              technical underpinnings that ensure quick load times and
              responsive design, we focus our efforts on every facet to ensure
              that your online representation stands out in the digital
              marketplace. The result is a well-coordinated symphony of design
              elements working in harmony to present your brand in the best
              possible light.
            </p>
          </div>

          <div className="pt-8 border-t border-border">
            <h2 className="text-3xl font-bold mb-6">Service Includes:</h2>
            <ul className="space-y-6">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Unlimited Pages –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Build as many pages as your business needs. No page limits,
                    ever.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Domain &amp; Hosting Included –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Domain registration, secure and fast hosting, all covered by
                    your yearly subscription.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Ongoing Maintenance –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    We keep your site up to date, secure and running smoothly
                    month after month.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Free Setup Fee –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    No upfront cost to get started. Rs 5,000 a year covers
                    everything.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Modern UI/UX –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Beautifully designed, responsive interfaces that enhance
                    user experience across every device.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Conversion-Focused –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Strategically designed layouts to maximize leads and sales.
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-background border-t border-border">
        <div className="container px-4 md:px-6 max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to know about our Smart Website.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {[
              {
                question: "How long does it take to build my website?",
                answer:
                  "Typically, a new Smart Website takes about 5-10 business days from the moment we receive all your content and requirements, depending on how many pages you need.",
              },
              {
                question: "Do I need to provide the images and text?",
                answer:
                  "Yes, you provide the text and specific images you want to use. However, we can also source high-quality stock photos relevant to your industry if needed.",
              },
              {
                question:
                  "What happens if I need changes after the website is live?",
                answer:
                  "Your subscription includes ongoing maintenance. Request edits any time and we'll keep your site fresh and up to date.",
              },
              {
                question: "Is domain hosting included?",
                answer:
                  "Yes! Your Smart Website subscription includes domain registration and secure, fast hosting as part of your yearly subscription, along with ongoing maintenance.",
              },
              {
                question: "Is there a limit on the number of pages?",
                answer:
                  "No. Smart Website includes unlimited pages — build as many as your business needs at no extra cost.",
              },
            ].map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left font-semibold text-lg">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 bg-muted/30 border-t border-border">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              One Simple Plan
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything your business needs online, with no setup fee and no
              page limits.
            </p>
          </div>

          <div className="grid md:grid-cols-1 gap-8 max-w-2xl mx-auto">
            <div className="relative group overflow-hidden rounded-2xl border-2 border-primary bg-card p-8 hover:shadow-lg transition-all flex flex-col">
              <div className="absolute top-0 inset-x-0 h-1 bg-primary"></div>
              <div className="inline-flex absolute top-4 right-4 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary text-primary-foreground">
                Free Setup
              </div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold">Smart Website</h3>
                <div className="mt-4 flex items-baseline text-4xl font-extrabold">
                  Rs 5,000
                  <span className="ml-1 text-xl font-medium text-muted-foreground">
                    /year
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  No setup fee · cancel anytime
                </p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Unlimited
                  pages
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Domain
                  included
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Secure, fast
                  hosting
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Ongoing
                  maintenance
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Desktop
                  &amp; mobile friendly
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> On-page SEO
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Contact form
                  &amp; chat widget
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Monthly
                  website edits
                </li>
              </ul>
              <Button className="w-full" size="lg" onClick={handleGetStarted}>
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Auth dialog for non-signed-in users */}
      <AuthDialog open={open} onOpenChange={setOpen} defaultMode="signup" />

      {/* Smart Website form popup */}
      <FormPopup
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) toast.dismiss();
        }}
        config={smartWebsiteFormConfig}
      />
    </div>
  );
}
