import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Star, CheckCircle2, Flag, ArrowRight, Search } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReviewCard } from "@/components/directory/ReviewCard";
import {
  getReviewsPage,
  getTopRatedThisMonth,
  type ReviewsPageReview,
  type TopRatedBusiness,
} from "@/lib/reviews-page.functions";

export const Route = createFileRoute("/reviews/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["reviews-page", { page: 1 }],
      queryFn: () => getReviewsPage({ data: { page: 1 } }),
      staleTime: 1000 * 60,
    });
    await context.queryClient.ensureQueryData({
      queryKey: ["top-rated-this-month"],
      queryFn: () => getTopRatedThisMonth(),
      staleTime: 1000 * 60 * 5,
    });
  },
  component: ReviewsIndexPage,
});

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-4 h-4 ${
            s <= rating
              ? "fill-primary text-primary"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function ReviewsIndexPage() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [minRating, setMinRating] = useState("");

  const fetchReviews = useServerFn(getReviewsPage);
  const fetchTop = useServerFn(getTopRatedThisMonth);

  const params = useMemo(
    () => ({
      page,
      category_slug: category || undefined,
      district_slug: district || undefined,
      min_rating: minRating ? Number(minRating) : undefined,
    }),
    [page, category, district, minRating],
  );

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews-page", params],
    queryFn: () => fetchReviews({ data: params }),
    staleTime: 1000 * 60,
  });

  const { data: topRated } = useQuery({
    queryKey: ["top-rated-this-month"],
    queryFn: () => fetchTop(),
    staleTime: 1000 * 60 * 5,
  });

  const reviews = (reviewsData?.reviews ?? []) as ReviewsPageReview[];
  const total = reviewsData?.total ?? 0;
  const hasMore = reviewsData?.hasMore ?? false;
  const topList = (topRated ?? []) as TopRatedBusiness[];

  const totalPages = Math.ceil(total / 20);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Who can write a review on Heapspark?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Any signed-in user can write one review per business. You cannot review a business you own.",
        },
      },
      {
        "@type": "Question",
        name: "Can business owners delete reviews?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Owners can reply to reviews but they can never delete or edit a review they did not write.",
        },
      },
      {
        "@type": "Question",
        name: "What does the Verified badge mean?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "A review is Verified when it was left from an in-store NFC or QR review stand, or when the reviewer has an enquiry or job application with that business.",
        },
      },
      {
        "@type": "Question",
        name: "How do I report a review?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Use the Report link on any review. Reviews with three or more reports are hidden until our team reviews them.",
        },
      },
    ],
  };

  return (
    <div className="container py-10 max-w-5xl">
      <SEOHead
        title="Reviews in Mauritius | Heapspark"
        description="Read the newest reviews of local Mauritian businesses on Heapspark. Filter by category, district and star rating, and write your own review."
        canonical="/reviews"
        schemaJson={faqSchema}
      />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Star className="w-7 h-7 text-primary fill-primary" /> Reviews on
          Heapspark
        </h1>
        <p className="text-muted-foreground mt-2">
          The newest reviews from Mauritian customers. Owners reply but never
          delete them.
        </p>
        <div className="mt-4 flex items-center gap-3 flex-wrap">
          <Button asChild>
            <Link to="/write-a-review">
              <Star className="w-4 h-4 mr-1.5" /> Write a review
            </Link>
          </Button>
        </div>
      </div>

      {/* Top-rated this month strip */}
      {topList.length > 0 && (
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-3">
            Top-rated businesses this month
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {topList.map((b) => (
              <Link key={b.id} to={`/business/${b.slug}`} className="block">
                <Card className="hover:border-primary/50 transition-colors">
                  <CardContent className="p-4 flex items-center gap-3">
                    {b.logo ? (
                      <img
                        src={b.logo}
                        alt={b.name}
                        className="w-10 h-10 rounded-lg object-cover bg-muted shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                        {b.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm truncate">{b.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Stars rating={Math.round(b.rating ?? 0)} />
                        <span className="text-xs text-muted-foreground">
                          {b.rating != null ? Number(b.rating).toFixed(1) : "—"}{" "}
                          ({b.review_count ?? 0})
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Select
              value={category}
              onValueChange={(v) => {
                setCategory(v === "all" ? "" : v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                <SelectItem value="restaurants">
                  Restaurants &amp; Food
                </SelectItem>
                <SelectItem value="beauty">Beauty &amp; Wellness</SelectItem>
                <SelectItem value="automotive">Automotive</SelectItem>
                <SelectItem value="home-services">Home Services</SelectItem>
                <SelectItem value="construction">
                  Construction &amp; Trades
                </SelectItem>
                <SelectItem value="health">Health &amp; Medical</SelectItem>
                <SelectItem value="professional-services">
                  Professional Services
                </SelectItem>
                <SelectItem value="shopping">Shopping &amp; Retail</SelectItem>
                <SelectItem value="fitness">Fitness &amp; Sports</SelectItem>
                <SelectItem value="hotels">
                  Hotels &amp; Accommodation
                </SelectItem>
                <SelectItem value="tourism">
                  Tourism &amp; Activities
                </SelectItem>
                <SelectItem value="education">
                  Education &amp; Training
                </SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="real-estate">Real Estate</SelectItem>
                <SelectItem value="financial">Financial Services</SelectItem>
                <SelectItem value="events">
                  Events &amp; Entertainment
                </SelectItem>
                <SelectItem value="other">Other Local Services</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={district}
              onValueChange={(v) => {
                setDistrict(v === "all" ? "" : v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                <SelectItem value="port-louis">Port Louis</SelectItem>
                <SelectItem value="pamplemousses">Pamplemousses</SelectItem>
                <SelectItem value="riviere-du-rempart">
                  Rivière du Rempart
                </SelectItem>
                <SelectItem value="flacq">Flacq</SelectItem>
                <SelectItem value="moka">Moka</SelectItem>
                <SelectItem value="plaines-wilhems">Plaines Wilhems</SelectItem>
                <SelectItem value="grand-port">Grand Port</SelectItem>
                <SelectItem value="savanne">Savanne</SelectItem>
                <SelectItem value="black-river">Black River</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={minRating}
              onValueChange={(v) => {
                setMinRating(v === "0" ? "" : v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Min stars" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Any rating</SelectItem>
                <SelectItem value="5">5 stars</SelectItem>
                <SelectItem value="4">4+ stars</SelectItem>
                <SelectItem value="3">3+ stars</SelectItem>
                <SelectItem value="2">2+ stars</SelectItem>
                <SelectItem value="1">1+ stars</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setCategory("");
                setDistrict("");
                setMinRating("");
                setPage(1);
              }}
            >
              Reset filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reviews list */}
      {reviews.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No reviews yet</h2>
            <p className="text-muted-foreground mb-4">
              Be the first to review a local Mauritian business.
            </p>
            <Button asChild>
              <Link to="/write-a-review">
                Write a review <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {total} review{total === 1 ? "" : "s"} · page {page} of{" "}
            {totalPages || 1}
          </p>
          {reviews.map((rev) => (
            <Link
              key={rev.id}
              to={`/business/${rev.business_slug}`}
              className="block group"
            >
              <div className="rounded-lg border bg-card p-4 sm:p-5 space-y-3 group-hover:border-primary/50 transition-colors">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">
                      {rev.business_name}
                    </span>
                    {(rev.source === "nfc" || rev.source === "widget") && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                      </span>
                    )}
                    {rev.reply && (
                      <span className="text-[10px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                        Owner replied
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(rev.created_at)}
                  </span>
                </div>

                <ReviewCardPublic rev={rev} />

                <div className="pt-1 flex items-center justify-end text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    View business <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}

          {/* Pagination */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {totalPages || 1}
            </span>
            <Button
              variant="outline"
              disabled={!hasMore}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* How reviews work */}
      <Card className="mt-12">
        <CardContent className="p-6 space-y-4">
          <h2 className="text-lg font-semibold">How reviews work</h2>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <span className="text-primary font-semibold shrink-0">·</span>
              <span>
                <strong className="text-foreground">Who can review:</strong> any
                signed-in user can leave one review per business. You cannot
                review a business you own.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-primary font-semibold shrink-0">·</span>
              <span>
                <strong className="text-foreground">Owners reply:</strong>{" "}
                businesses can reply to a review, but they can never delete or
                edit a review they did not write.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-primary font-semibold shrink-0">·</span>
              <span>
                <strong className="text-foreground">Verified:</strong> a review
                is Verified when it was left from an in-store NFC or QR review
                stand, or when the reviewer has an enquiry or job application
                with that business.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-primary font-semibold shrink-0">·</span>
              <span>
                <strong className="text-foreground">Report:</strong> use the
                Report link on any review. Reviews with three or more reports
                are hidden until our team reviews them.
              </span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* Lightweight public review card (no report button — reporting happens on the
   business profile page). Reused to render the review body inside the list. */
function ReviewCardPublic({ rev }: { rev: ReviewsPageReview }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Stars rating={rev.rating} />
        {rev.title && (
          <span className="font-semibold text-sm">{rev.title}</span>
        )}
      </div>
      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
        {rev.body}
      </p>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>By {rev.author_name}</span>
      </div>
      {rev.reply && (
        <div className="bg-muted/40 border-l-2 border-primary rounded-r-lg p-3 text-xs space-y-1">
          <div className="font-semibold text-foreground">
            Owner / Management
          </div>
          <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
            {rev.reply}
          </p>
        </div>
      )}
    </div>
  );
}

export default ReviewsIndexPage;
