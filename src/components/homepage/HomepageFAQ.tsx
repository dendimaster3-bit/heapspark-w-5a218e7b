/**
 * Homepage FAQ accordion — 6 questions, one open at a time.
 * Renders FAQPage structured data alongside the visible accordion.
 */
import { Link } from "@/lib/router-compat";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "How much does it cost to list my business?",
    a: "Spark is Rs 500/year and includes a full profile, reviews, an NFC/QR review stand, unlimited photos, jobs, businesses for sale and Launchpad. Blaze is Rs 4,500/year and adds a Smart Website and every feature with no limits.",
  },
  {
    q: "How do reviews work?",
    a: "Customers leave verified reviews via your profile, the embeddable widget, or your in-store NFC/QR stand. You can reply but never delete a review.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. You can cancel your membership anytime. Your business stays listed with its reviews, and you keep your account. Paid features like jobs and ads pause until you reactivate.",
  },
  {
    q: "Can I post jobs?",
    a: "Any paid plan (Spark or Blaze) can post unlimited jobs at no extra fee. Blaze jobs are featured for their first 7 days.",
  },
  {
    q: "Do you take a cut of sales?",
    a: "No. Businesses for sale listings cost a one-time fee and you keep 100% of the sale price.",
  },
  {
    q: "How do I get more reviews?",
    a: "Share your stand link, embed the widget on your site, and showcase your best reviews with the TrustBox-style embed on your own website.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export function HomepageFAQ() {
  return (
    <section id="faq" className="py-16">
      <div className="container px-4 md:px-6 max-w-3xl">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((f, i) => (
            <AccordionItem key={f.q} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Still have questions?{" "}
          <Link to="/contact" className="text-primary hover:underline">
            Contact us
          </Link>
        </p>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </div>
    </section>
  );
}
