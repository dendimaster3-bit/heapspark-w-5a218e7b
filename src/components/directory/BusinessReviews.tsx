import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star, Plus, ExternalLink, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { ReviewCard } from "./ReviewCard";
import { WriteReviewForm } from "./WriteReviewForm";
import { getBusinessReviews, reportReviewFn } from "@/lib/reviews.functions";
import { toast } from "sonner";

interface BusinessReviewsProps {
  businessId: string;
  businessName: string;
  businessSlug: string;
  googleReviewLink?: string;
  autoOpenReview?: boolean;
  reviewSource?: "profile" | "widget" | "nfc";
}

type SortKey = "newest" | "highest" | "lowest";

export function BusinessReviews({
  businessId,
  businessName,
  businessSlug,
  googleReviewLink,
  autoOpenReview,
  reviewSource = "profile",
}: BusinessReviewsProps) {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchReviews = useServerFn(getBusinessReviews);
  const reportFn = useServerFn(reportReviewFn);

  const reviewsQuery = useQuery({
    queryKey: ["reviews", businessId],
    queryFn: () => fetchReviews({ data: { business_id: businessId } }),
    enabled: !!businessId,
    staleTime: 1000 * 30,
  });

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [filterStar, setFilterStar] = useState<number | null>(null);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const reviews = reviewsQuery.data?.reviews ?? [];
  const average = reviewsQuery.data?.average ?? null;
  const total = reviewsQuery.data?.total ?? 0;
  const distribution = reviewsQuery.data?.distribution ?? [];

  useEffect(() => {
    if (autoOpenReview) {
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      if (user) {
        setShowReviewForm(true);
      } else {
        setAuthOpen(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenReview, user]);

  const sortedReviews = useMemo(() => {
    let list = [...reviews];
    if (filterStar !== null) {
      list = list.filter((r) => r.rating === filterStar);
    }
    if (sortKey === "highest") {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortKey === "lowest") {
      list.sort((a, b) => a.rating - b.rating);
    } else {
      list.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    }
    return list;
  }, [reviews, sortKey, filterStar]);

  const reportMutation = useMutation({
    mutationFn: (reviewId: string) =>
      reportFn({
        data: { review_id: reviewId, reason: reportReason.trim() || undefined },
      }),
    onSuccess: () => {
      toast.success("Report submitted. Our team will review it.");
      setReportingId(null);
      setReportReason("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section ref={sectionRef} className="space-y-6 scroll-mt-20">
      {/* Header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            Customer Reviews
            {total > 0 && (
              <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {total}
              </span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real feedback from customers who visited or used services.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {googleReviewLink && (
            <Button variant="outline" size="sm" asChild>
              <a
                href={googleReviewLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Review on Google
              </a>
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => {
              if (!user) {
                setAuthOpen(true);
                return;
              }
              setShowReviewForm((v) => !v);
            }}
            className="gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Write Review
          </Button>
        </div>
      </div>

      {/* Star Rating Distribution Breakdown */}
      {total > 0 && (
        <Card className="border bg-card/60">
          <CardContent className="p-5">
            <div className="grid sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 text-center sm:text-left sm:border-r sm:pr-6">
                <div className="flex items-baseline justify-center sm:justify-start gap-2">
                  <span className="text-4xl font-extrabold text-foreground">
                    {average}
                  </span>
                  <span className="text-muted-foreground text-sm font-medium">
                    / 5.0
                  </span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1 my-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(Number(average))
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Based on {total} {total === 1 ? "review" : "reviews"}
                </p>
              </div>

              <div className="sm:col-span-8 space-y-1.5">
                {distribution.map(({ star, count }) => {
                  const percentage = total > 0 ? (count / total) * 100 : 0;
                  const active = filterStar === star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setFilterStar((prev) => (prev === star ? null : star))
                      }
                      className={`flex items-center gap-3 text-xs w-full text-left rounded px-1 py-0.5 transition-colors ${
                        active ? "bg-primary/10" : "hover:bg-muted/50"
                      }`}
                    >
                      <span className="w-12 text-muted-foreground font-medium flex items-center gap-1">
                        {star}{" "}
                        <Star className="w-3 h-3 fill-primary text-primary" />
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-muted-foreground font-medium">
                        {count}
                      </span>
                    </button>
                  );
                })}
                {filterStar !== null && (
                  <button
                    type="button"
                    onClick={() => setFilterStar(null)}
                    className="text-[11px] text-primary font-medium hover:underline"
                  >
                    Clear filter ({filterStar}★)
                  </button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sort controls */}
      {total > 0 && (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">Sort:</span>
          {(["newest", "highest", "lowest"] as SortKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSortKey(k)}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                sortKey === k
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              }`}
            >
              {k === "newest"
                ? "Newest"
                : k === "highest"
                  ? "Highest"
                  : "Lowest"}
            </button>
          ))}
        </div>
      )}

      {/* Write review form */}
      {showReviewForm && user && (
        <WriteReviewForm
          businessId={businessId}
          businessName={businessName}
          businessSlug={businessSlug}
          user={user}
          source={reviewSource}
          onClose={() => setShowReviewForm(false)}
        />
      )}

      {/* Reviews list */}
      {sortedReviews.length > 0 ? (
        <div className="space-y-4">
          {sortedReviews.map((rev) => (
            <ReviewCard
              key={rev.id}
              rev={rev}
              isMine={user?.id === rev.user_id}
              onReport={() => setReportingId(rev.id)}
            />
          ))}
        </div>
      ) : total === 0 ? (
        <div className="text-center py-8 px-4 border border-dashed rounded-xl bg-muted/20">
          <Star className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="font-semibold text-sm">No reviews yet</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
            Have you visited {businessName}? Be the first to share your
            experience with the community.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                if (!user) {
                  setAuthOpen(true);
                  return;
                }
                setShowReviewForm(true);
              }}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Write First Review
            </Button>
            {googleReviewLink && (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={googleReviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Review on
                  Google
                </a>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">
          No {filterStar}★ reviews.{" "}
          <button
            onClick={() => setFilterStar(null)}
            className="text-primary font-medium hover:underline"
          >
            Show all
          </button>
        </p>
      )}

      {/* Report dialog */}
      <Dialog
        open={!!reportingId}
        onOpenChange={(o) => !o && setReportingId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report this review</DialogTitle>
            <DialogDescription>
              Let our team know why this review should be reviewed. False
              reports may lead to action against your account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              rows={3}
              placeholder="Reason (optional)"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              maxLength={500}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReportingId(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={reportMutation.isPending}
                onClick={() =>
                  reportingId && reportMutation.mutate(reportingId)
                }
                className="gap-1.5"
              >
                <Flag className="w-3.5 h-3.5" />
                {reportMutation.isPending ? "Sending…" : "Report"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Auth dialog for unsigned visitors */}
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </section>
  );
}
