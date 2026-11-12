/**
 * Heapspark Directory Data Layer
 * Frontend-only directory. Businesses start empty and are added here
 * manually after they sign up via the membership form (sent to CRM).
 *
 * NOTE: live data now comes from Cloud (see src/hooks/use-directory-data.ts).
 * The static BUSINESSES/CATEGORIES arrays below are kept as a fallback and
 * for the legacy Business type used by BusinessCard / BusinessProfile.
 */

import type { BusinessRow } from "@/lib/directory.functions";

/** Map a Cloud business row to the legacy Business interface used by cards/pages. */
export const mapBusinessRow = (b: BusinessRow): Business => ({
  id: b.id,
  slug: b.slug,
  name: b.name,
  logo: b.logo ?? undefined,
  cover: b.cover ?? undefined,
  category: b.category_slug,
  description: b.description ?? "",
  district: b.district_slug,
  locality: b.locality_slug,
  address: b.address ?? undefined,
  phone: b.phone ?? undefined,
  whatsapp: b.whatsapp ?? undefined,
  email: b.email ?? undefined,
  website: b.website ?? undefined,
  googleMapsUrl: b.google_maps_url ?? undefined,
  googleReviewLink: b.google_review_link ?? undefined,
  services: b.services ?? undefined,
  products: b.products ?? undefined,
  gallery: undefined,
  reviews: [],
  social:
    (b.social as {
      facebook?: string;
      instagram?: string;
      linkedin?: string;
    }) ?? undefined,
  promoOffer: b.promo_offer ?? undefined,
  hours: (b.hours as { day: string; hours: string }[]) ?? undefined,
  featured: b.is_featured,
  foundingMember: b.is_founding_member,
  foundingPartnerCategory: b.founding_partner_category ?? undefined,
  rating: b.rating != null ? Number(b.rating) : undefined,
  reviewCount: b.review_count ?? undefined,
  standCode: b.stand_code ?? undefined,
  createdAt: b.created_at,
});

export interface BusinessReviewReply {
  authorName: string; // e.g. "Owner / Management"
  date: string;
  text: string;
}

export interface BusinessReview {
  id: string;
  authorName: string;
  rating: number; // 1-5
  date: string;
  text: string;
  photos?: string[]; // uploaded customer photos of experience
  verified?: boolean;
  reply?: BusinessReviewReply; // public owner response
}

export interface BusinessHours {
  day: string;
  hours: string; // "09:00 - 17:00" or "Closed"
}

export interface Business {
  id?: string;
  slug: string;
  name: string;
  logo?: string;
  cover?: string;
  category: string; // category slug
  description: string;
  district: string; // district slug
  locality: string; // locality slug
  address?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  googleMapsUrl?: string;
  googleReviewLink?: string;
  services?: string[];
  products?: string[];
  gallery?: string[];
  reviews?: BusinessReview[];
  social?: { facebook?: string; instagram?: string; linkedin?: string };
  promoOffer?: string;
  hours?: BusinessHours[];
  featured?: boolean;
  foundingMember?: boolean; // true for the first 100 activated memberships
  foundingPartnerCategory?: string; // category slug claimed by a Founding Partner (one per category)
  rating?: number; // only if real data exists
  reviewCount?: number;
  standCode?: string; // 5-character admin-set stand code
  isFounding?: boolean;
  isFeatured?: boolean;
  claimed?: boolean;
  createdAt?: string;
  source?: "nfc" | "qr" | "organic";
}

/* ── Founding Membership Control ─────────────────────────── */
export const FOUNDING_MEMBER_LIMIT = 100;

export const getFoundingMemberCount = (): number =>
  BUSINESSES.filter((b) => b.foundingMember).length;

export const isFoundingAvailable = (): boolean =>
  getFoundingMemberCount() < FOUNDING_MEMBER_LIMIT;

export const foundingSlotsLeft = (): number =>
  Math.max(0, FOUNDING_MEMBER_LIMIT - getFoundingMemberCount());

export interface Category {
  slug: string;
  name: string;
  icon: string; // lucide icon name
  intro: string;
}

export interface District {
  slug: string;
  name: string;
  localities: string[]; // locality slugs
}

/* ── Categories ───────────────────────────────────────────── */
export const CATEGORIES: Category[] = [
  {
    slug: "restaurants",
    name: "Restaurants & Food",
    icon: "UtensilsCrossed",
    intro:
      "Discover restaurants, cafés, bakeries and food spots across Mauritius.",
  },
  {
    slug: "beauty",
    name: "Beauty & Wellness",
    icon: "Sparkles",
    intro: "Salons, spas, barbers and wellness professionals near you.",
  },
  {
    slug: "automotive",
    name: "Automotive",
    icon: "Car",
    intro: "Garages, mechanics, car wash and auto services in Mauritius.",
  },
  {
    slug: "home-services",
    name: "Home Services",
    icon: "Home",
    intro: "Plumbers, electricians, cleaners and home maintenance pros.",
  },
  {
    slug: "construction",
    name: "Construction & Trades",
    icon: "HardHat",
    intro: "Builders, contractors, painters and trade specialists.",
  },
  {
    slug: "health",
    name: "Health & Medical",
    icon: "HeartPulse",
    intro: "Clinics, dentists, pharmacies and medical professionals.",
  },
  {
    slug: "professional-services",
    name: "Professional Services",
    icon: "Briefcase",
    intro: "Lawyers, accountants, consultants and professional firms.",
  },
  {
    slug: "shopping",
    name: "Shopping & Retail",
    icon: "ShoppingBag",
    intro: "Shops, boutiques, retailers and local stores.",
  },
  {
    slug: "fitness",
    name: "Fitness & Sports",
    icon: "Dumbbell",
    intro: "Gyms, trainers, sports clubs and fitness centres.",
  },
  {
    slug: "hotels",
    name: "Hotels & Accommodation",
    icon: "BedDouble",
    intro: "Hotels, guesthouses and accommodation across Mauritius.",
  },
  {
    slug: "tourism",
    name: "Tourism & Activities",
    icon: "MapPin",
    intro: "Tours, excursions and activities around the island.",
  },
  {
    slug: "education",
    name: "Education & Training",
    icon: "GraduationCap",
    intro: "Schools, tutors, training centres and courses.",
  },
  {
    slug: "technology",
    name: "Technology",
    icon: "Laptop",
    intro: "IT services, repair, software and tech providers.",
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    icon: "Building2",
    intro: "Agents, rentals, property and real estate services.",
  },
  {
    slug: "financial",
    name: "Financial Services",
    icon: "Landmark",
    intro: "Banks, insurance, loans and financial advisors.",
  },
  {
    slug: "events",
    name: "Events & Entertainment",
    icon: "PartyPopper",
    intro: "Event planners, DJs, venues and entertainment.",
  },
  {
    slug: "other",
    name: "Other Local Services",
    icon: "Store",
    intro: "Other trusted local businesses across Mauritius.",
  },
];

/* ── Districts & Localities ───────────────────────────────── */
export const DISTRICTS: District[] = [
  {
    slug: "port-louis",
    name: "Port Louis",
    localities: [
      "port-louis",
      "pailles",
      "roche-terre",
      "belle-rose",
      "cassis",
      "plaine-verte",
      "tranquebar",
      "vallee-pitot",
    ],
  },
  {
    slug: "pamplemousses",
    name: "Pamplemousses",
    localities: [
      "pamplemousses",
      "goodlands",
      "grand-baie",
      "cap-malheureux",
      "trou-aux-biches",
      "mont-choisy",
      "grand-gaube",
      "pointe-aux-piments",
      "albion",
      "triolet",
      "baie-du-tombeau",
      "fond-du-sac",
      "notre-dame",
      "calebasses",
      "creve-coeur",
      "le-hochet",
      "plaine-des-papayes",
      "ville-bague",
      "petit-raffray",
      "abercrombie",
      "congomah",
    ],
  },
  {
    slug: "riviere-du-rempart",
    name: "Rivière du Rempart",
    localities: [
      "riviere-du-rempart",
      "mapou",
      "roches-noires",
      "lavenir",
      "esperance-trebuchet",
      "depinay",
      "belle-vue-maurel",
      "piton",
      "camp-diable",
      "queen-victoria",
      "camp-ithier",
      "olivia",
      "bois-des-amourettes",
    ],
  },
  {
    slug: "flacq",
    name: "Flacq",
    localities: [
      "centre-de-flacq",
      "poste-de-flacq",
      "belle-mare",
      "quatre-cocos",
      "camp-de-masque",
      "camp-de-masque-pave",
      "camp-thorel",
      "seizieme-mille",
      "laventure",
      "bon-accueil",
      "bel-air-riviere-seche",
      "ecroignard",
      "grande-retraite",
      "quatre-soeurs",
      "deux-fers",
      "brisee-verdiere",
      "mdine-camp-de-masque",
      "plaine-des-roches",
      "saint-julien-dhotman",
      "petit-bel-air",
      "grand-sable",
    ],
  },
  {
    slug: "moka",
    name: "Moka",
    localities: [
      "moka",
      "saint-pierre",
      "camp-thorel",
      "providence",
      "highlands",
      "helvetia",
      "montagne-blanche",
      "dagotiere",
      "eau-coulee",
      "quartier-militaire",
      "melrose",
      "palma",
      "cottage",
    ],
  },
  {
    slug: "plaines-wilhems",
    name: "Plaines Wilhems",
    localities: [
      "curepipe",
      "vacoas",
      "quatre-bornes",
      "beau-bassin",
      "rose-hill",
      "phoenix",
      "floreal",
      "saint-jean",
      "trianon",
      "camp-fouquereaux",
      "la-marie",
      "surinam",
      "solferino",
      "montagne-longue",
      "la-laura-malenga",
      "coromandel",
      "soreze",
    ],
  },
  {
    slug: "grand-port",
    name: "Grand Port",
    localities: [
      "mahebourg",
      "rose-belle",
      "plaine-magnien",
      "surinam",
      "nouvelle-france",
      "grand-sable",
      "quatre-soeurs",
      "mare-dalbert",
      "mare-la-chaux",
      "mare-tabac",
      "bois-des-amourettes",
      "union-park",
      "cluny",
      "lescalier",
      "bambous-virieux",
      "esperance-trebuchet",
      "vieux-grand-port",
      "dubreuil",
      "ferney",
      "camp-diable",
      "grand-river-south-east",
      "providence",
      "riviere-des-creoles",
      "bel-air-riviere-seche",
    ],
  },
  {
    slug: "savanne",
    name: "Savanne",
    localities: [
      "souillac",
      "surinam",
      "saint-aubin",
      "cluny",
      "riviere-des-anguilles",
      "grand-bois",
      "camp-diable",
      "chemin-grenier",
      "britannia",
      "bel-ombre",
      "riviere-des-creoles",
      "benares",
      "bois-cheri",
      "saint-hubert",
      "baie-du-cap",
      "tyack",
      "combo",
      "riviere-du-poste",
    ],
  },
  {
    slug: "black-river",
    name: "Black River",
    localities: [
      "flic-en-flac",
      "tamarin",
      "cascavelle",
      "case-noyale",
      "bel-ombre",
      "le-morne",
      "bambous",
      "gros-cailloux",
      "petite-riviere",
      "albion",
      "la-gaulette",
      "richelieu",
      "chamarel",
      "grande-riviere-noire",
      "les-salines",
    ],
  },
];

import { BUSINESSES_LIST } from "./businesses";

/* ── Businesses ────────────────────────────────────────────── */
export const BUSINESSES: Business[] = BUSINESSES_LIST;

/* ── Helper functions ─────────────────────────────────────── */
export const getCategory = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug);
export const getDistrict = (slug: string) =>
  DISTRICTS.find((d) => d.slug === slug);

export const localityName = (
  districtSlug: string,
  localitySlug: string,
): string => {
  const d = getDistrict(districtSlug);
  if (!d) return localitySlug;
  // Convert slug to readable name
  return toTitleCase(localitySlug.replace(/-/g, " "));
};

export const toTitleCase = (s: string): string =>
  s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1));

export const getBusinessBySlug = (slug: string) =>
  BUSINESSES.find((b) => b.slug === slug);

export const getBusinessesByCategory = (categorySlug: string) =>
  BUSINESSES.filter((b) => b.category === categorySlug);

export const getBusinessesByDistrict = (districtSlug: string) =>
  BUSINESSES.filter((b) => b.district === districtSlug);

export const getBusinessesByLocality = (
  districtSlug: string,
  localitySlug: string,
) =>
  BUSINESSES.filter(
    (b) => b.district === districtSlug && b.locality === localitySlug,
  );

export const getFeaturedBusinesses = () => BUSINESSES.filter((b) => b.featured);

/* ── Contact link helpers ─────────────────────────────────── */

/**
 * Normalize a Google review link into a reliable deep link that works
 * in real browsers. Older records used `?placeid=` (no underscore) which
 * 404s, and some used the `reviews` endpoint. We rebuild to the official
 * `writereview` deep link using `place_id`.
 */
export const buildGoogleReviewUrl = (link?: string): string | undefined => {
  if (!link) return undefined;
  const trimmed = link.trim();
  // Directly preserve short links (g.page, share.google, maps.app.goo.gl)
  if (
    trimmed.startsWith("https://g.page/") ||
    trimmed.startsWith("http://g.page/") ||
    trimmed.startsWith("https://share.google/") ||
    trimmed.startsWith("http://share.google/") ||
    trimmed.includes("goo.gl/")
  ) {
    return trimmed;
  }
  // Extract a Place ID from older search.google.com/local URLs
  const placeIdMatch = trimmed.match(/place_?id=([A-Za-z0-9_-]+)/i);
  if (placeIdMatch) {
    return `https://search.google.com/local/writereview?place_id=${placeIdMatch[1]}`;
  }
  return trimmed;
};

/**
 * Build a wa.me URL from a raw phone/whatsapp string. Strips everything
 * but digits and ensures it has a country code (defaults to Mauritius 230
 * if it looks like a local 7-8 digit number).
 */
export const buildWhatsAppUrl = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  let digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return undefined;
  // Mauritius local numbers are 7-8 digits; prepend country code if missing.
  if (digits.length <= 8 && !digits.startsWith("230")) {
    digits = "230" + digits;
  }
  return `https://wa.me/${digits}`;
};

/**
 * Build a tel: link from a raw phone string.
 */
export const buildTelUrl = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  return `tel:${raw.replace(/\s+/g, "")}`;
};

export interface SearchFilters {
  query?: string;
  category?: string;
  district?: string;
  locality?: string;
}

export const searchBusinesses = (filters: SearchFilters): Business[] => {
  return BUSINESSES.filter((b) => {
    if (filters.category && b.category !== filters.category) return false;
    if (filters.district && b.district !== filters.district) return false;
    if (filters.locality && b.locality !== filters.locality) return false;
    if (filters.query) {
      const q = filters.query.toLowerCase();
      const haystack =
        `${b.name} ${b.description} ${b.category} ${b.locality} ${b.district} ${(b.services || []).join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
};

/**
 * Resolve a locality slug to its owning district slug.
 * Because some locality names appear in more than one district,
 * we pick the first district that contains the locality.
 * For combo landing pages (/:category/:locality) this is used when
 * no district is specified in the URL.
 */
export const findDistrictByLocality = (
  localitySlug: string,
): string | undefined => {
  const d = DISTRICTS.find((dist) => dist.localities.includes(localitySlug));
  return d?.slug;
};

/**
 * Get businesses matching a category + locality (across all districts
 * that contain that locality, or scoped to a specific district when given).
 */
export const getBusinessesByCategoryAndLocality = (
  categorySlug: string,
  localitySlug: string,
  districtSlug?: string,
): Business[] => {
  return BUSINESSES.filter((b) => {
    if (b.category !== categorySlug) return false;
    if (b.locality !== localitySlug) return false;
    if (districtSlug && b.district !== districtSlug) return false;
    return true;
  });
};

/**
 * Get businesses matching a category + district.
 */
export const getBusinessesByCategoryAndDistrict = (
  categorySlug: string,
  districtSlug: string,
): Business[] => {
  return BUSINESSES.filter(
    (b) => b.category === categorySlug && b.district === districtSlug,
  );
};
