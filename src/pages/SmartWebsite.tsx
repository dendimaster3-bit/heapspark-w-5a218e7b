import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { Link } from "@/lib/router-compat";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { fireConfetti as confetti } from "@/lib/confetti";

const LOCATION_ID = "0EcSh6i97ofu8mXauM0m";
const TRACKING_ID = "tk_74661a21fec14063896988428f01f042";
const PROJECT_ID = "1794246272879492560";

function getTrackingSessionId(): string {
  try {
    const sid = document.cookie.match(
      /(?:^|;\s*)__vibe_sid=([0-9a-f-]{36})(?:;|$)/,
    )?.[1];
    if (sid) return sid;
  } catch {}
  return crypto.randomUUID();
}

function OrderForm({
  planName,
  onClose,
}: {
  planName: string;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const trackingPayload = {
        type: "external_form_submission",
        timestamp: Date.now(),
        formId: `${planName} Form`,
        formData: {
          first_name: formData.name,
          email: formData.email,
          phone: formData.phone,
          "contact.plan": planName,
        },
        formLabels: {
          first_name: "Name",
          email: "Email",
          phone: "Phone",
          "contact.plan": "Selected Plan",
        },
        url: window.location.href,
        title: document.title,
        path: window.location.pathname,
        userAgent: navigator.userAgent,
        trackingId: TRACKING_ID,
        locationId: LOCATION_ID,
        projectId: PROJECT_ID,
        sessionId: getTrackingSessionId(),
        properties: {
          deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent)
            ? "mobile"
            : "desktop",
          source: "ai_studio",
          projectId: PROJECT_ID,
          formName: `${planName} Form`,
        },
      };

      await fetch(
        "https://backend.leadconnectorhq.com/external-tracking/events",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            version: "2021-07-28",
          },
          body: JSON.stringify(trackingPayload),
        },
      ).catch(() => {});

      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      toast.success("Order request sent! We will contact you shortly.");
      onClose();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label htmlFor={`name-${planName}`}>Full Name</Label>
        <Input
          id={`name-${planName}`}
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="John Doe"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`email-${planName}`}>Email</Label>
        <Input
          id={`email-${planName}`}
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="john@example.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`phone-${planName}`}>Mobile/WhatsApp Number</Label>
        <Input
          id={`phone-${planName}`}
          type="tel"
          required
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="+230 XXXX XXXX"
        />
      </div>
      <Button
        type="submit"
        className="w-full h-12 font-bold text-lg mt-2"
        disabled={loading}
      >
        {loading ? "Sending..." : "Confirm Request"}
      </Button>
    </form>
  );
}

export default function SmartWebsite() {
  const [openPlan1, setOpenPlan1] = useState(false);
  const [openPlan2, setOpenPlan2] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead
        title="Smart Website Offer"
        description="Beautiful website design - Modern, Responsive, and Conversion-Focused Websites"
        canonical="/offer/smart-website"
      />

      {/* Hero Section */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-yellow-400 uppercase">
              Beautiful Website Design
            </h1>
            <p className="text-xl md:text-2xl font-medium">
              Modern, Responsive, and Conversion-Focused Websites
            </p>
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
                    Modern UI/UX –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Beautifully designed interfaces that enhance user experience
                    and engagement.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Fast & Responsive –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Optimized for speed and performance across all devices.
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
                    Strategically designed layouts to maximize sales and lead
                    generation.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Custom Branding –{" "}
                  </span>
                  <span className="text-muted-foreground">
                    Tailored design that reflects your brand's identity and
                    vision.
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
              Everything you need to know about our web design process and
              timelines.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {[
              {
                question: "How long does it take to build my website?",
                answer:
                  "Typically, a 1-page website takes about 3-5 business days, while a 5-page website takes 7-10 business days from the moment we receive all your content and requirements.",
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
                  "Both our plans include monthly website edits. The 1-page plan includes 3 edits per month, and the 5-page plan includes unlimited edits to keep your site fresh.",
              },
              {
                question: "Is domain hosting included?",
                answer:
                  "Yes! Both plans include domain registration and secure, fast hosting as part of your monthly subscription.",
              },
              {
                question: "Can I upgrade my plan later?",
                answer:
                  "Absolutely. You can start with the 1-page website and upgrade to the 5-page plan whenever your business is ready to expand.",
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
              Choose Your Plan
            </h2>
            <p className="text-xl text-muted-foreground">
              Select the best website package for your business needs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Pricing 1 */}
            <div className="relative group overflow-hidden rounded-2xl border bg-card p-8 hover:border-primary/50 transition-all flex flex-col">
              <div className="mb-6">
                <h3 className="text-2xl font-bold">1-Page Website</h3>
                <div className="mt-4 flex items-baseline text-4xl font-extrabold">
                  Rs 1000
                  <span className="ml-1 text-xl font-medium text-muted-foreground">
                    /mo
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  + Rs 1000 Setup Fee
                </p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Desktop and
                  Mobile Friendly Site
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> On-Page
                  Website SEO
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Domain
                  included
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Contact Form
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Chat Widget
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Mobile App
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> 3 Website
                  Edits per month
                </li>
              </ul>
              <Dialog open={openPlan1} onOpenChange={setOpenPlan1}>
                <DialogTrigger asChild>
                  <Button className="w-full" size="lg">
                    Get Started
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Get 1-Page Website</DialogTitle>
                    <DialogDescription>
                      Fill out the form below to start your 1-Page Website
                      process.
                    </DialogDescription>
                  </DialogHeader>
                  <OrderForm
                    planName="1-Page Website"
                    onClose={() => setOpenPlan1(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Pricing 2 */}
            <div className="relative group overflow-hidden rounded-2xl border-2 border-primary bg-card p-8 hover:shadow-lg transition-all flex flex-col">
              <div className="absolute top-0 inset-x-0 h-1 bg-primary"></div>
              <div className="inline-flex absolute top-4 right-4 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary text-primary-foreground">
                Most Popular
              </div>
              <div className="mb-6">
                <h3 className="text-2xl font-bold">5-Page Website</h3>
                <div className="mt-4 flex items-baseline text-4xl font-extrabold">
                  Rs 2000
                  <span className="ml-1 text-xl font-medium text-muted-foreground">
                    /mo
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  + Rs 5000 Setup Fee
                </p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Everything
                  in 1-Page, PLUS:
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Calendar
                  Booking System
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Google
                  Review Automation/Widget
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Unlimited
                  Website Edits Per Month
                </li>
              </ul>
              <Dialog open={openPlan2} onOpenChange={setOpenPlan2}>
                <DialogTrigger asChild>
                  <Button className="w-full" size="lg">
                    Get Started
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Get 5-Page Website</DialogTitle>
                    <DialogDescription>
                      Fill out the form below to start your 5-Page Website
                      process.
                    </DialogDescription>
                  </DialogHeader>
                  <OrderForm
                    planName="5-Page Website"
                    onClose={() => setOpenPlan2(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
