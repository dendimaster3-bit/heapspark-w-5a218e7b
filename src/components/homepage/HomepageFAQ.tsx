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
    q: "Is it free to list my business on Heapspark?",
    a: "Yes. The Free plan costs nothing and includes a full profile, reviews, and a review stand. Paid plans add more photos, review insights, jobs, and ads.",
  },
  {
    q: "How do reviews work?",
    a: "Customers leave verified reviews via your profile, the embeddable widget, or your in-store NFC/QR stand. You can reply but never delete a review.",
  },
  {
    q: "What is a Founding Partner?",
    a: "The first 100 businesses on a paid Basic plan lock Rs 250/month for life and get the Founding badge. The price never increases, even on renewal.",
  },
  {
    q: "Can I post jobs?",
    a: "Any paid plan (Basic, Pro, or Premium) can post unlimited jobs at no extra fee. Pro and Premium jobs are featured for their first 7 days.",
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
              <AccordionTrigger className="text-left">
                {f.q}
              </AccordionTrigger>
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
