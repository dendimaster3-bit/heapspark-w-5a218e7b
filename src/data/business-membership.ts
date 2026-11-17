export interface FaqItem {
  q: string;
  a: string;
}

export const BUSINESS_FAQS: FaqItem[] = [
  {
    q: "How much does it cost to list my business?",
    a: "The Free plan costs nothing and includes a full profile, reviews, and a review stand. Spark is Rs 250/month or Rs 2,500/year, and Blaze is Rs 1,500/month or Rs 15,000/year.",
  },
  {
    q: "Is there a free listing?",
    a: "Yes. The Free plan costs nothing and includes a full profile, reviews, and a review stand. Paid plans add more photos, review insights, jobs, and ads.",
  },
  {
    q: "Is the NFC/QR Review Stand included?",
    a: "Yes. A Heapspark NFC/QR Review Stand is included as part of the business membership.",
  },
  {
    q: "What happens after I submit my application?",
    a: "Our team reviews your details, activates your profile and prepares your NFC/QR Review Stand for delivery. We'll contact you to confirm next steps.",
  },
  {
    q: "Can I upgrade to a website later?",
    a: "Yes. Heapspark Smart Website services are available separately and can be added at any time.",
  },
];

/**
 * Maps membership plan values to real Payments price IDs.
 */
export const PLAN_PRICE_IDS: Record<string, string> = {};
