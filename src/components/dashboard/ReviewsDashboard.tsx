import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star, Flag, Send, BarChart3, Lock, Award, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { ReviewCard } from "@/components/directory/ReviewCard";
import {
  getOwnerReviews,
  postReply,
  reportReviewFn,
  getReviewInsights,
} from "@/lib/reviews.functions";
import {
  getOwnerShowcases,
  addShowcaseItemFn,
  getReviewShowcaseMembership,
} from "@/lib/showcase.functions";
import { toast } from "sonner";

type SortKey = "newest" | "highest" | "lowest";
type OwnerReview = Awaited<ReturnType<typeof getOwnerReviews>>[number];

export function ReviewsDashboard() {
  const fetchOwnerReviews = useServerFn(getOwnerReviews);
  const postReplyFn = useServerFn(postReply);
  const reportFn = useServerFn(reportReviewFn);
  const fetchInsights = useServerFn(getReviewInsights);

  const { data: reviews = [] } = useQuery({
    queryKey: ["owner-reviews"],
    queryFn: () => fetchOwnerReviews(),
    staleTime: 1000 * 30,
  });

  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [filterStar, setFilterStar] = useState<number | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [insightsBusinessId, setInsightsBusinessId] = useState<string | null>(
    null,
  );
  const queryClient = useQueryClient();

  const sortedReviews = [...reviews].sort((a, b) => {
    if (filterStar !== null) {
      // no-op: filter applied below
    }
    if (sortKey === "highest") return b.rating - a.rating;
    if (sortKey === "lowest") return a.rating - b.rating;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
  const filteredReviews =
    filterStar !== null
      ? sortedReviews.filter((r) => r.rating === filterStar)
      : sortedReviews;

  // Group by business to check can_reply
  const businessesWithReviews =
    reviews.length > 0 ? [...new Set(reviews.map((r) => r.business_id))] : [];

  const replyMutation = useMutation({
    mutationFn: ({ reviewId, text }: { reviewId: string; text: string }) =>
      postReplyFn({ data: { review_id: reviewId, reply: text } }),
    onSuccess: () => {
      toast.success("Reply posted.");
      queryClient.invalidateQueries({ queryKey: ["owner-reviews"] });
      setReplyingId(null);
      setReplyText("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const reportMutation = useMutation({
    mutationFn: (reviewId: string) =>
      reportFn({
        data: { review_id: reviewId, reason: reportReason.trim() || undefined },
      }),
    onSuccess: () => {
      toast.success("Report submitted.");
      setReportingId(null);
      setReportReason("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const insightsQuery = useQuery({
    queryKey: ["review-insights", insightsBusinessId],
    queryFn: () =>
      fetchInsights({ data: { business_id: insightsBusinessId! } }),
    enabled: !!insightsBusinessId,
  });

  if (reviews.length === 0) {
    return (
      <DashboardEmptyState
        title="No reviews yet"
        description="Reviews customers leave on your business profiles will appear here. Share your Review Stand link to collect your first review."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reviews</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Read, reply to, and report reviews left for your businesses.
        </p>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="all">All reviews</TabsTrigger>
          <TabsTrigger
            value="insights"
            onClick={() => {
              // open insights for the first business by default
              if (!insightsBusinessId && businessesWithReviews[0]) {
                setInsightsBusinessId(businessesWithReviews[0]);
              }
            }}
          >
            <BarChart3 className="w-3.5 h-3.5 mr-1.5" /> Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-4">
          {/* Filters + sort */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground">Filter:</span>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterStar((prev) => (prev === s ? null : s))}
                className={`px-2 py-1 rounded-full font-medium transition-colors inline-flex items-center gap-1 ${
                  filterStar === s
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
              >
                {s} <Star className="w-3 h-3 fill-current" />
              </button>
            ))}
            <span className="text-muted-foreground ml-2">Sort:</span>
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

          {filteredReviews.map((rev) => (
            <Card key={rev.id} className="border shadow-none">
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="text-xs text-muted-foreground font-medium border-b pb-2 mb-1">
                  On{" "}
                  <span className="text-foreground font-semibold">
                    {rev.business_name}
                  </span>
                </div>
                <ReviewCard
                  rev={rev}
                  isMine={false}
                  onReport={() => setReportingId(rev.id)}
                />
                {/* Reply box */}
                {!rev.reply && (
                  <div className="border-t pt-3 space-y-2">
                    {replyingId === rev.id ? (
                      <>
                        <Textarea
                          rows={2}
                          placeholder="Write a public reply to this review…"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          maxLength={2000}
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setReplyingId(null);
                              setReplyText("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            disabled={
                              replyMutation.isPending || !replyText.trim()
                            }
                            onClick={() =>
                              replyMutation.mutate({
                                reviewId: rev.id,
                                text: replyText.trim(),
                              })
                            }
                            className="gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {replyMutation.isPending
                              ? "Posting…"
                              : "Post reply"}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground hover:text-primary gap-1"
                        onClick={() => {
                          setReplyingId(rev.id);
                          setReplyText("");
                        }}
                      >
                        <Send className="w-3 h-3" /> Reply to this review
                      </Button>
                    )}
                  </div>
                )}
                {rev.reply && (
                  <div className="text-xs text-muted-foreground border-t pt-2">
                    <span className="text-foreground font-medium">
                      Replied.
                    </span>{" "}
                    You can't edit the reply here yet.
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="insights" className="mt-4">
          {businessesWithReviews.length === 0 ? (
            <DashboardEmptyState
              title="No insights yet"
              description="Insights appear once your business has reviews."
            />
          ) : (
            <Card className="border">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Review Insights</h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  Available on Pro and Premium plans. Upgrade from Billing to
                  unlock rating trends, reply rate and reviews by source.
                </p>
                {insightsQuery.data && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="rounded-lg border p-3 bg-muted/20">
                        <p className="text-xs text-muted-foreground">
                          Total reviews
                        </p>
                        <p className="text-xl font-bold">
                          {insightsQuery.data.total}
                        </p>
                      </div>
                      <div className="rounded-lg border p-3 bg-muted/20">
                        <p className="text-xs text-muted-foreground">
                          Reply rate
                        </p>
                        <p className="text-xl font-bold">
                          {insightsQuery.data.replyRate}%
                        </p>
                      </div>
                      <div className="rounded-lg border p-3 bg-muted/20">
                        <p className="text-xs text-muted-foreground">
                          Avg rating
                        </p>
                        <p className="text-xl font-bold">
                          {insightsQuery.data.byMonth.length > 0
                            ? (
                                insightsQuery.data.byMonth.reduce(
                                  (a, m) => a + m.avg,
                                  0,
                                ) / insightsQuery.data.byMonth.length
                              ).toFixed(1)
                            : "—"}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-2">
                        Rating over time
                      </p>
                      <div className="space-y-1.5">
                        {insightsQuery.data.byMonth.map((m) => (
                          <div
                            key={m.month}
                            className="flex items-center gap-3 text-xs"
                          >
                            <span className="w-20 text-muted-foreground">
                              {m.month}
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${(m.avg / 5) * 100}%` }}
                              />
                            </div>
                            <span className="w-12 text-right font-medium">
                              {m.avg}★ ({m.count})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-2">
                        Reviews by source
                      </p>
                      <div className="space-y-1.5">
                        {insightsQuery.data.bySource.map((s) => (
                          <div
                            key={s.source}
                            className="flex items-center gap-3 text-xs"
                          >
                            <span className="w-24 text-muted-foreground capitalize">
                              {s.source}
                            </span>
                            <span className="flex-1">
                              {s.count} reviews · {s.avg}★ avg
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Report dialog */}
      <Dialog
        open={!!reportingId}
        onOpenChange={(o) => !o && setReportingId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report to Heapspark</DialogTitle>
            <DialogDescription>
              Flag a review that violates our guidelines. Our team will review
              it.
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
    </div>
  );
}
