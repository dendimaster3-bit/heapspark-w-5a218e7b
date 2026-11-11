import { useMemo } from "react";
import { SEOHead } from "@/components/SEOHead";
import {
  useCategories,
  useFeaturedBusinesses,
  useFoundingCount,
  useSettings,
  useActiveBusinesses,
} from "@/hooks/use-directory-data";
import { useQuery } from "@tanstack/react-query";
import { getHomepageData } from "@/lib/homepage.functions";
import { mapBusinessRow } from "@/data/directory";
import { HomepageHero } from "@/components/homepage/HomepageHero";
import { HomepageStatsStrip } from "@/components/homepage/HomepageStatsStrip";
import { HomepageBrowseCategories } from "@/components/homepage/HomepageBrowseCategories";
import { HomepageBusinessTabs } from "@/components/homepage/HomepageBusinessTabs";
import { HomepageLatestReviews } from "@/components/homepage/HomepageLatestReviews";
import { HomepageMoreThanDirectory } from "@/components/homepage/HomepageMoreThanDirectory";
import { HomepageExploreDistricts } from "@/components/homepage/HomepageExploreDistricts";
import { HomepageForBusinesses } from "@/components/homepage/HomepageForBusinesses";
import { HomepageFAQ } from "@/components/homepage/HomepageFAQ";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { data: categoriesData } = useCategories();
  const { data: featuredRows } = useFeaturedBusinesses();
  const { data: activeRows } = useActiveBusinesses();
  const { data: foundingCount = 0 } = useFoundingCount();
  const { data: settings } = useSettings();

  const { data: homepage } = useQuery({
    queryKey: ["homepage-data"],
    queryFn: () => getHomepageData(),
    staleTime: 1000 * 60 * 2,
  });

  const categories = categoriesData ?? [];
  const featured = useMemo(
    () => (featuredRows ?? []).map(mapBusinessRow),
    [featuredRows],
  );
  const allBusinesses = useMemo(
    () => (activeRows ?? []).map(mapBusinessRow),
    [activeRows],
  );

  const foundingSpots = settings?.founding_spots ?? 100;
  const slotsLeft = Math.max(0, foundingSpots - foundingCount);

  return (
    <div className="flex flex-col">
      <SEOHead
        title="Find Local Businesses Mauritians Trust | Heapspark"
        description="Search Mauritius' local business directory. Verified reviews, in-store NFC/QR stands, jobs, businesses for sale, and launches across all 9 districts."
        canonical="/"
        ogImage="https://vibe.filesafe.space/1777481850115067753/attachments/4716af43-394f-4b7e-8774-7e7b1296db8f.jpg"
      />

      {/* 1. Hero: Mauritius flag SVG, H1 with "trust" in primary, search bar + Near me, popular chips, 3 trust points */}
      <HomepageHero />

      {/* 2. Stats strip: 9 districts, 150+ localities, categories, live threshold counts or Rs 0 */}
      <HomepageStatsStrip
        categoryCount={categories.length}
        settings={settings}
        homepage={homepage}
      />

      {/* 3. Browse by category: top 8 with icons, plus link to all 17 */}
      <HomepageBrowseCategories
        categories={categories}
        businesses={allBusinesses}
      />

      {/* 4. Businesses on Heapspark: Featured / Top rated / Newest with fill logic */}
      <HomepageBusinessTabs featured={featured} allBusinesses={allBusinesses} />

      {/* 5. Latest reviews from Mauritians: 4 newest (60+ chars, verified/owner-replied tags) */}
      <HomepageLatestReviews reviews={homepage?.reviews ?? []} />

      {/* 6. More than a directory: 3 cards (Jobs, Businesses for sale, Launching today with live upvote) */}
      <HomepageMoreThanDirectory homepage={homepage} />

      {/* 7. Explore all 9 districts + popular category-in-district chips from live data */}
      <HomepageExploreDistricts
        categories={categories}
        businesses={allBusinesses}
      />

      {/* 8. For business owners band: benefits, stand photo, live founding counter, 4 plans with monthly/yearly */}
      <HomepageForBusinesses
        foundingSpots={foundingSpots}
        slotsLeft={slotsLeft}
      />

      {/* 9. FAQ accordion (6 questions, single collapsible) + FAQPage JSON-LD */}
      <HomepageFAQ />

      {/* 10. Orange band: "Discover local. Grow local." */}
      <section className="py-14 bg-primary text-primary-foreground">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-5xl mx-auto text-center md:text-left">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Discover local. Grow local.
              </h2>
              <p className="text-sm md:text-base text-primary-foreground/90 mt-1">
                Mauritius' businesses, reviews, jobs and launches in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/directory">Find a business</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/15"
                asChild
              >
                <Link to="/for-businesses">List your business free</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
