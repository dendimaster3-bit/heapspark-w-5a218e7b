export interface SidebarAd {
  id: string;
  name: string;
  tagline: string;
  href: string;
  iconBg: string;
  cardBg: string;
  badge?: string;
  position: "left" | "right";
  slotIndex: number;
}

export interface PremiumCategorySpot {
  categorySlug: string;
  businessName: string;
  tagline: string;
  href: string;
  logoInitial: string;
}

// 5 on left, 5 on right across website — all 10 slots empty for now
export const SIDEBAR_ADS_LEFT: SidebarAd[] = [
  {
    id: "l-1",
    name: "Advertise Here",
    tagline: "Main Ad Spot #1 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "left",
    slotIndex: 1,
  },
  {
    id: "l-2",
    name: "Advertise Here",
    tagline: "Main Ad Spot #2 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "left",
    slotIndex: 2,
  },
  {
    id: "l-3",
    name: "Advertise Here",
    tagline: "Main Ad Spot #3 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "left",
    slotIndex: 3,
  },
  {
    id: "l-4",
    name: "Advertise Here",
    tagline: "Main Ad Spot #4 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "left",
    slotIndex: 4,
  },
  {
    id: "l-5",
    name: "Advertise Here",
    tagline: "Main Ad Spot #5 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "left",
    slotIndex: 5,
  },
];

export const SIDEBAR_ADS_RIGHT: SidebarAd[] = [
  {
    id: "r-1",
    name: "Advertise Here",
    tagline: "Main Ad Spot #6 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "right",
    slotIndex: 1,
  },
  {
    id: "r-2",
    name: "Advertise Here",
    tagline: "Main Ad Spot #7 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "right",
    slotIndex: 2,
  },
  {
    id: "r-3",
    name: "Advertise Here",
    tagline: "Main Ad Spot #8 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "right",
    slotIndex: 3,
  },
  {
    id: "r-4",
    name: "Advertise Here",
    tagline: "Main Ad Spot #9 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "right",
    slotIndex: 4,
  },
  {
    id: "r-5",
    name: "Advertise Here",
    tagline: "Main Ad Spot #10 — Reach thousands across Mauritius",
    href: "/advertise",
    iconBg: "bg-primary/20 text-primary",
    cardBg: "bg-card border-primary/30 hover:border-primary",
    badge: "Rs 1,000/mo",
    position: "right",
    slotIndex: 5,
  },
];

// Premium category spot defaults: 1 per category
export const PREMIUM_CATEGORY_SPOTS: Record<string, PremiumCategorySpot> = {
  restaurants: {
    categorySlug: "restaurants",
    businessName: "Lekip Chennai Emplas",
    tagline: "Authentic flavours & grilled specials in Nouvelle France",
    href: "/business/lekip-chennai-emplas",
    logoInitial: "L",
  },
  beauty: {
    categorySlug: "beauty",
    businessName: "Shimmi Nailies",
    tagline:
      "Exclusive custom press-on nails & luxury manicures in Roches Noires",
    href: "/business/shimmi-nailies",
    logoInitial: "S",
  },
};

export const AD_LIMITS = {
  mainSidebarsTotal: 10,
  mainSidebarsActive: 8,
  featuredHomepageTotal: 5,
  featuredHomepageActive: 5,
  premiumCategoryTotal: 17, // 17 categories in directory.ts
  premiumCategoryActive: 2,
};
