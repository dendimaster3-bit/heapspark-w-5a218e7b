/**
 * Stats strip under the hero: 9 districts, localities, 17 categories, Rs 0.
 * Swaps in live business + review counts when thresholds are met.
 */
export function StatsStrip({
  districtCount,
  localityCount,
  categoryCount,
  liveBusinessCount,
  liveReviewCount,
  businessThreshold,
  reviewThreshold,
}: {
  districtCount: number;
  localityCount: number;
  categoryCount: number;
  liveBusinessCount: number;
  liveReviewCount: number;
  businessThreshold: number;
  reviewThreshold: number;
}) {
  const showLiveBusiness = liveBusinessCount >= businessThreshold;
  const showLiveReviews = liveReviewCount >= reviewThreshold;

  const stats = [
    { label: "districts", value: `${districtCount}` },
    { label: "localities", value: `${localityCount}` },
    { label: "categories", value: `${categoryCount}` },
    {
      label: "businesses",
      value: showLiveBusiness ? `${liveBusinessCount}` : null,
      fallback: "Free to search",
    },
    {
      label: "reviews",
      value: showLiveReviews ? `${liveReviewCount}` : null,
      fallback: "Free to review",
    },
  ].filter((s) => s.value !== null);

  return (
    <section className="py-8 border-b bg-card">
      <div className="container px-4 md:px-6">
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-primary">
                {s.value}
              </div>
              <div className="text-xs md:text-sm text-muted-foreground">
                {s.label}
              </div>
            </div>
          ))}
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-primary">
              Rs 0
            </div>
            <div className="text-xs md:text-sm text-muted-foreground">
              to search & review
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
