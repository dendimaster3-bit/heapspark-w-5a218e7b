import { Link } from "@/lib/router-compat";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { useActiveAdBookings } from "@/hooks/use-phase2b-data";
import type { AdBookingRow } from "@/hooks/use-phase2b-data";

/** A sidebar ad slot: either an active booking or an empty "Advertise Here" card. */
interface RailSlot {
  id: string;
  name: string;
  tagline: string;
  href: string;
  badge?: string;
  isEmpty: boolean;
}

const EMPTY_TAGLINE = "Reach thousands across Mauritius";

function buildRail(
  bookings: AdBookingRow[],
  position: "left" | "right",
): RailSlot[] {
  const active = bookings.filter(
    (b) => b.product_slug === "main_ad_spot" && b.position === position,
  );
  const slots: RailSlot[] = [];
  let shownEmptyCount = 0;

  for (let i = 1; i <= 5; i++) {
    const booking = active.find((b) => b.slot_index === i);
    if (booking) {
      const creative = (booking.creative ?? {}) as Record<string, string>;
      slots.push({
        id: booking.id,
        name: creative.business_name || "Sponsored",
        tagline: creative.tagline || "",
        href: creative.destination_url || "/advertise",
        badge: creative.badge || "Ad",
        isEmpty: false,
      });
    } else if (shownEmptyCount === 0) {
      // Show at most one "Your business here · N spots left" card per rail
      const emptySpotsLeft = 5 - active.length;
      slots.push({
        id: `empty-${position}-${i}`,
        name: "Your business here",
        tagline: `${emptySpotsLeft} spot${emptySpotsLeft > 1 ? "s" : ""} left · ${EMPTY_TAGLINE}`,
        href: "/advertise",
        badge: "Rs 1,000/mo",
        isEmpty: true,
      });
      shownEmptyCount++;
    } else {
      // Fill remaining empty slots with Heapspark's own content (On Heapspark)
      const heapsparkFeatures = [
        {
          name: "Launchpad",
          tagline: "Discover new Mauritian projects and upvote makers",
          href: "/launchpad",
          badge: "On Heapspark",
        },
        {
          name: "Jobs in Mauritius",
          tagline: "Explore latest openings from top local employers",
          href: "/jobs",
          badge: "On Heapspark",
        },
        {
          name: "Businesses For Sale",
          tagline: "Browse verified opportunities or sell your business",
          href: "/business-for-sale",
          badge: "On Heapspark",
        },
        {
          name: "Smart Website",
          tagline: "Fast unlimited-page websites built for your business",
          href: "/offer/smart-website",
          badge: "On Heapspark",
        },
      ];
      const filler = heapsparkFeatures[(i - 1) % heapsparkFeatures.length];
      slots.push({
        id: `promo-${position}-${i}`,
        name: filler.name,
        tagline: filler.tagline,
        href: filler.href,
        badge: filler.badge,
        isEmpty: false,
      });
    }
  }
  return slots;
}

function AdRailItem({ ad }: { ad: RailSlot }) {
  return (
    <Link
      to={ad.href}
      className={`group block p-4 rounded-xl border transition-all duration-200 text-left shadow-md bg-card border-border hover:border-primary/60 hover:shadow-primary/10 ${
        ad.isEmpty ? "border-dashed border-primary/40 bg-muted/20" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm bg-primary/20 text-primary border border-primary/30">
          {ad.isEmpty ? <Sparkles className="w-5 h-5" /> : ad.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <h4 className="text-sm font-bold truncate group-hover:text-primary transition-colors text-foreground">
              {ad.name}
            </h4>
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary shrink-0 opacity-70 group-hover:opacity-100 transition-all" />
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mt-1">
            {ad.tagline}
          </p>
          {ad.badge && (
            <span className="inline-block mt-2 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/20">
              {ad.badge}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function MobileAdTicker({ position }: { position: "top" | "bottom" }) {
  const { data: bookings } = useActiveAdBookings();
  const allSlots = [
    ...buildRail(bookings ?? [], "left"),
    ...buildRail(bookings ?? [], "right"),
  ];

  return (
    <div
      className={`w-full overflow-hidden bg-black/95 border-y border-border py-2 select-none ${
        position === "top"
          ? "sticky top-14 md:top-0 z-30"
          : "fixed bottom-0 left-0 right-0 md:left-[var(--sidebar-width,248px)] z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.4)] backdrop-blur-md"
      }`}
    >
      <div className="flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-widest text-primary mb-1">
        <Sparkles className="w-3 h-3" />
        <span>Main Ad Spots</span>
        <Link
          to="/advertise"
          className="ml-auto text-xs text-white hover:text-primary underline flex items-center gap-0.5"
        >
          Book Spot <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Infinite Horizontal Scrolling Ticker */}
      <div className="relative w-full overflow-hidden flex whitespace-nowrap">
        <div className="animate-marquee flex items-center gap-3">
          {allSlots.map((ad, idx) => (
            <Link
              key={`m1-${ad.id}-${idx}`}
              to={ad.href}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-primary/30 hover:border-primary text-xs shrink-0 shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
              <span className="font-bold text-foreground max-w-[140px] truncate">
                {ad.name}
              </span>
              <span className="text-[11px] text-muted-foreground max-w-[180px] truncate">
                {ad.tagline}
              </span>
              <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-sm ml-1">
                {ad.badge || "Ad"}
              </span>
            </Link>
          ))}
        </div>
        <div
          className="animate-marquee2 flex items-center gap-3 absolute top-0 left-0"
          aria-hidden="true"
        >
          {allSlots.map((ad, idx) => (
            <Link
              key={`m2-${ad.id}-${idx}`}
              to={ad.href}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-primary/30 hover:border-primary text-xs shrink-0 shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
              <span className="font-bold text-foreground max-w-[140px] truncate">
                {ad.name}
              </span>
              <span className="text-[11px] text-muted-foreground max-w-[180px] truncate">
                {ad.tagline}
              </span>
              <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-sm ml-1">
                {ad.badge || "Ad"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SidebarAdRails() {
  const { data: bookings } = useActiveAdBookings();
  const left = buildRail(bookings ?? [], "left");
  const right = buildRail(bookings ?? [], "right");

  return (
    <>
      {/* Left Sidebar Rail */}
      <aside
        aria-label="Sponsored Main Ad Spots Left"
        className="hidden 2xl:flex flex-col gap-2.5 fixed left-2 top-20 bottom-4 w-60 z-20 overflow-y-auto pr-1 select-none pointer-events-auto"
      >
        <div className="flex items-center justify-between px-1 text-xs uppercase font-extrabold tracking-wider text-primary">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Sponsored
          </span>
          <Link
            to="/advertise"
            className="hover:text-foreground text-muted-foreground transition-colors flex items-center gap-0.5 text-[11px] font-bold"
          >
            Advertise <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        {left.map((ad) => (
          <AdRailItem key={ad.id} ad={ad} />
        ))}
      </aside>

      {/* Right Sidebar Rail */}
      <aside
        aria-label="Sponsored Main Ad Spots Right"
        className="hidden 2xl:flex flex-col gap-2.5 fixed right-2 top-20 bottom-4 w-60 z-20 overflow-y-auto pl-1 select-none pointer-events-auto"
      >
        <div className="flex items-center justify-between px-1 text-xs uppercase font-extrabold tracking-wider text-primary">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Featured Ads
          </span>
          <Link
            to="/advertise"
            className="hover:text-foreground text-muted-foreground transition-colors flex items-center gap-0.5 text-[11px] font-bold"
          >
            Advertise <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        {right.map((ad) => (
          <AdRailItem key={ad.id} ad={ad} />
        ))}
      </aside>
    </>
  );
}
