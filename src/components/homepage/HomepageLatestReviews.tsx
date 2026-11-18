/**
 * Latest reviews from Mauritians: the newest published reviews with at least 60 characters
 */
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import type { HomepageReview } from "@/lib/homepage.functions";

export function HomepageLatestReviews({
  reviews,
}: {
  reviews: HomepageReview[];
}) {
  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="py-10 md:py-16 bg-muted/20 scroll-mt-20">
      <div className="container px-4 md:px-6">
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div>
            <h2 className="text-xl md:text-3xl font-extrabold tracking-tight">
              Latest reviews from Mauritians
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
              Every review comes from a signed-in customer. Owners can reply,
              never delete.
            </p>
          </div>
          <Button
            size="sm"
            asChild
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs h-9"
          >
            <Link to="/write-a-review">Write a review</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {reviews.slice(0, 4).map((r) => (
            <div
              key={r.id}
              className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex text-orange-500 text-xs">
                    {"★".repeat(r.rating)}
                  </div>
                  {r.verified && (
                    <span className="text-[10px] bg-orange-950/40 text-orange-400 border border-orange-500/30 px-1.5 py-0.5 rounded-full font-medium">
                      Verified
                    </span>
                  )}
                </div>

                <p className="font-bold text-sm mb-1.5 line-clamp-1">
                  {r.body ? r.body.slice(0, 40) + "…" : "Review"}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-3 mb-3">
                  "{r.body}"
                </p>
              </div>

              <div className="pt-3 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                    {r.author_name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">
                      {r.author_name}
                    </p>
                    <Link
                      to={`/business/${r.business_slug}`}
                      className="text-[11px] text-primary hover:underline truncate block"
                    >
                      {r.business_name}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
