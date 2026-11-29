export interface FaqItem {
  q: string;
  a: string;
}

export const BUSINESS_FAQS: FaqItem[] = [
  {
    q: "How much does it cost to list my business?",
    a: "Spark is Rs 500/year and Blaze is Rs 4,500/year. Smart Website is Rs 5,000/year separately.",
  },
  {
    q: "Is there a free listing?",
    a: "New businesses start on a paid plan. Spark (Rs 500/year) includes a full profile, reviews, a review stand, jobs, and launches. Blaze (Rs 4,500/year) adds the Smart Website.",
  },
  {
    q: "Is the NFC/QR Review Stand included?",
    a: "Yes. A Heapspark NFC/QR Review Stand is included with every Spark and Blaze plan.",
  },
  {
    q: "What happens after I submit my application?",
    a: "Our team reviews your details, activates your profile and prepares your NFC/QR Review Stand for delivery. We'll contact you to confirm next steps.",
  },
  {
    q: "Can I add a website later?",
    a: "Yes. The Smart Website (Rs 5,000/year) can be added at any time, and it's included free with the Blaze plan.",
  },
];

/**
 * Maps membership plan values to real Payments price IDs.
 */
export const PLAN_PRICE_IDS: Record<string, string> = {};
