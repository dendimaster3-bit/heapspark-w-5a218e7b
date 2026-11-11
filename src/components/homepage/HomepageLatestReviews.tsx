/**
 * Latest reviews from Mauritians: the 4 newest published reviews (60+ chars,
 * at most one per business) with Verified and Owner replied tags. Hidden until
 * 3 such reviews exist.
 */
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, CheckCircle2 } from "lucide-react";
import type { HomepageReview } from "@/lib/homepage.functions";

export function HomepageLatestReviews({
  reviews,
}: {
  reviews: HomepageReview[];
}) {
  if (reviews.length < 3) return null;

  return (
    <section id="reviews" className="py-16 scroll-mt-20">
      <div className="container px-4 md:px-6">
        <div className="flex items-center justify-between max-w-5xl mx-auto mb-8 flex-wrap gap-3">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              Latest reviews from Mauritians
            </h2>
            <p className="text-muted-foreground text-sm">
              Real reviews from real customers.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/directory#write-review">
              <Star className="w-4 h-4 mr-1 text-primary" /> Write a review
            </Link>
          </Button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {reviews.slice(0, 4).map((r) => (
            <Card key={r.id} className="flex flex-col">
              <CardContent className="p-5 flex flex-col gap-2 flex-1">
                <div className="flex items-center gap-2">
                  {r.author_avatar_url ? (
                    <img
                      src={r.author_avatar_url}
                      alt={r.author_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                      {r.author_name.charAt(0)}
                    </div>
                  )}
                  <span className="text-sm font-medium truncate">
                    {r.author_name.split(" ")[0]}
                  </span>
                  {(r.source === "nfc" || r.source === "widget") && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-sm">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < r.rating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                  {r.body}
                </p>
                {r.reply && (
                  <p className="text-xs text-foreground/80 border-l-2 border-primary/40 pl-2 italic">
                    <strong className="not-italic">Owner replied:</strong>{" "}
                    {r.reply.slice(0, 100)}
                    {r.reply.length > 100 ? "…" : ""}
                  </p>
                )}
                <Link
                  to={`/business/${r.business_slug}`}
                  className="text-xs text-primary hover:underline mt-1"
                >
                  {r.business_name} →
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
