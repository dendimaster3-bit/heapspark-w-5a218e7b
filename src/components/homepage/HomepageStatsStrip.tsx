/**
 * Homepage stats strip: 9 districts, 150+ localities, N categories, and either
 * "Rs 0 to search & review" or live business/review counts when thresholds are met.
 */
import type { SettingsRow } from "@/lib/directory.functions";
import type { HomepageData } from "@/lib/homepage.functions";

export function HomepageStatsStrip({
  categoryCount,
  settings,
  homepage,
}: {
  categoryCount: number;
  settings: SettingsRow | null | undefined;
  homepage: HomepageData | undefined;
}) {
  const bizThreshold = settings?.stats_business_threshold ?? 100;
  const reviewThreshold = settings?.stats_review_threshold ?? 250;
  const showLiveBizCount = (homepage?.activeBusinessCount ?? 0) >= bizThreshold;
  const showLiveReviewCount =
    (homepage?.publishedReviewCount ?? 0) >= reviewThreshold;

  return (
    <section className="border-y bg-card">
      <div className="container px-4 md:px-6 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-2xl md:text-3xl font-extrabold text-primary">
              9
            </p>
            <p className="text-xs text-muted-foreground">districts</p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-extrabold text-primary">
              150+
            </p>
            <p className="text-xs text-muted-foreground">localities</p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-extrabold text-primary">
              {categoryCount || 17}
            </p>
            <p className="text-xs text-muted-foreground">categories</p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-extrabold text-primary">
              {showLiveBizCount
                ? `${homepage?.activeBusinessCount ?? 0}`
                : "Rs 0"}
            </p>
            <p className="text-xs text-muted-foreground">
              {showLiveBizCount ? "active businesses" : "to search & review"}
            </p>
          </div>
        </div>
        {showLiveReviewCount && (
          <p className="text-center text-xs text-muted-foreground mt-3">
            {homepage?.publishedReviewCount ?? 0} published reviews from
            Mauritians
          </p>
        )}
      </div>
    </section>
  );
}
