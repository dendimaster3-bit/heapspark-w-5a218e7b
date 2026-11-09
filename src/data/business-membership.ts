export interface FaqItem {
  q: string;
  a: string;
}

export const BUSINESS_FAQS: FaqItem[] = [
  {
    q: "How much does it cost to list my business?",
    a: "The first 100 qualifying businesses can join for Rs 250/month or Rs 2,500/year. After the founding allocation is filled, standard membership is Rs 500/month or Rs 5,000/year.",
  },
  {
    q: "Is there a free listing?",
    a: "No. Heapspark is a membership-based business directory. Every active listing requires an active Heapspark membership.",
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
 * Maps MembershipPlanPicker plan values to real Payments price IDs. All four
 * membership prices (founding + standard, monthly + yearly) are configured in
 * Payments, so every plan flows straight to checkout.
 */
export const PLAN_PRICE_IDS: Record<string, string> = {
  "founding-monthly": "6ac914bcad26af42ead2af20",
  "founding-yearly": "6ac91936d444536f78038bdf",
  "standard-monthly": "6ac9167caa711274ec0e69d4",
  "standard-yearly": "6ac91952fd6e88b1d4fa2745",
};
