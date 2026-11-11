/**
 * Mauritius flag drawn in SVG (no emoji), plus shared homepage constants.
 */
export function MauritiusFlag({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 8"
      className={className}
      role="img"
      aria-label="Mauritius flag"
    >
      <rect width="12" height="2" y="0" fill="#EA2839" />
      <rect width="12" height="2" y="2" fill="#1A206D" />
      <rect width="12" height="2" y="4" fill="#FFD500" />
      <rect width="12" height="2" y="6" fill="#00A551" />
    </svg>
  );
}

export const POPULAR_SEARCHES = [
  "Restaurants",
  "Salon",
  "Plumber",
  "Dentist",
  "Hotel",
  "Real estate",
  "Mechanic",
  "Gym",
];

export const HOMEPAGE_FAQS = [
  {
    question: "What is Heapspark?",
    answer:
      "Heapspark is Mauritius' local business directory and growth platform. Consumers discover, contact and review local businesses; owners get a profile, a review stand, jobs, ads and more.",
  },
  {
    question: "Is it free to search and review businesses?",
    answer:
      "Yes. Searching the directory and leaving reviews is completely free — no sign-up required to browse.",
  },
  {
    question: "How much does it cost to list my business?",
    answer:
      "There's a free listing, plus Basic (Rs 250/mo), Pro (Rs 750/mo) and Premium (Rs 1,500/mo). The first 100 Basic members lock Rs 250/mo for life as Founding members.",
  },
  {
    question: "Can owners delete bad reviews?",
    answer:
      "No. Owners can reply to reviews but never delete them. Reviews are verified through in-store NFC/QR stands and customer enquiries.",
  },
  {
    question: "What is the NFC/QR Review Stand?",
    answer:
      "A physical stand placed in your business that customers tap or scan to leave a verified review on your Heapspark profile instantly.",
  },
  {
    question: "Can I upgrade or downgrade my plan later?",
    answer:
      "Yes. Upgrades take effect immediately (prorated). Downgrades apply at your next renewal. Founding members keep the locked price for life.",
  },
];
