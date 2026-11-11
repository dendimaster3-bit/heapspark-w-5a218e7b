/**
 * Businesses on Heapspark: tabs for Featured / Top rated / Newest, with fill
 * logic so the homepage never shows an empty state (if a tab has fewer than 4,
 * it is filled from the other tabs).
 */
import { useState, useMemo } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  BusinessCard,
  EmptyDirectoryState,
} from "@/components/directory/BusinessCard";
import type { Business } from "@/data/directory";

type BizTab = "featured" | "top" | "new";

export function HomepageBusinessTabs({
  featured,
  allBusinesses,
}: {
  featured: Business[];
  allBusinesses: Business[];
}) {
  const [tab, setTab] = useState<BizTab>("featured");

  const featuredList = useMemo(() => featured.slice(0, 6), [featured]);

  const topRatedList = useMemo(() => {
    const withReviews = allBusinesses
      .filter((b) => b.reviewCount && b.reviewCount >= 3)
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    if (withReviews.length >= 4) return withReviews.slice(0, 6);
    // fallback: most reviewed
    return [...allBusinesses]
      .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
      .slice(0, 6);
  }, [allBusinesses]);

  const newestList = useMemo(
    () =>
      [...allBusinesses]
        .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
        .slice(0, 6),
    [allBusinesses],
  );

  const lists: Record<BizTab, Business[]> = {
    featured: featuredList,
    top: topRatedList,
    new: newestList,
  };

  // Fill from other tabs when the active tab has fewer than 4.
  const displayList = useMemo(() => {
    const current = lists[tab];
    if (current.length >= 4) return current.slice(0, 6);
    const others = [
      ...lists.featured,
      ...lists.top,
      ...lists.new,
    ].filter((b) => !current.some((x) => x.slug === b.slug));
    return [...current, ...others].slice(0, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, lists]);

  return (
    <section className="py-16 bg-muted/30">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Businesses on Heapspark
          </h2>
          <p className="text-muted-foreground">
            Discover local businesses Mauritians trust.
          </p>
        </div>
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as BizTab)}
          className="max-w-5xl mx-auto"
        >
          <div className="flex justify-center mb-8">
            <TabsList>
              <TabsTrigger value="featured">Featured</TabsTrigger>
              <TabsTrigger value="top">Top rated</TabsTrigger>
              <TabsTrigger value="new">Newest</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value={tab}>
            {displayList.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayList.map((b) => (
                  <BusinessCard key={b.slug} business={b} />
                ))}
              </div>
            ) : (
              <EmptyDirectoryState />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
