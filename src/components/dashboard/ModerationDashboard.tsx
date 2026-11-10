import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Shield, Eye, EyeOff, Star, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getReportedReviews,
  resolveReports,
  adminHideReview,
} from "@/lib/reviews.functions";
import { toast } from "sonner";

type ReportedItem = Awaited<ReturnType<typeof getReportedReviews>>[number];

export function ModerationDashboard() {
  const fetchReported = useServerFn(getReportedReviews);
  const resolveFn = useServerFn(resolveReports);
  const hideFn = useServerFn(adminHideReview);
  const queryClient = useQueryClient();

  const { data: reported = [], isLoading } = useQuery({
    queryKey: ["reported-reviews"],
    queryFn: () => fetchReported(),
    staleTime: 1000 * 30,
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      reviewId,
      action,
    }: {
      reviewId: string;
      action: "dismiss" | "keep_hidden";
    }) => resolveFn({ data: { review_id: reviewId, action } }),
    onSuccess: () => {
      toast.success("Reports resolved.");
      queryClient.invalidateQueries({ queryKey: ["reported-reviews"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const hideMutation = useMutation({
    mutationFn: (reviewId: string) => hideFn({ data: { review_id: reviewId } }),
    onSuccess: () => {
      toast.success("Review hidden.");
      queryClient.invalidateQueries({ queryKey: ["reported-reviews"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!isLoading && reported.length === 0) {
    return (
      <DashboardEmptyState
        title="No reported reviews"
        description="Reviews flagged by users will appear here for moderation. Reviews with 3+ reports are auto-hidden until you review them."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" /> Moderation
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review reported content. Dismiss false reports or hide content that
          violates guidelines.
        </p>
      </div>

      <div className="space-y-4">
        {reported.map((item: ReportedItem) => {
          const rev = item.review;
          const isHidden = rev.status === "hidden";
          return (
            <Card key={rev.id} className="border shadow-none">
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold">
                      {item.reports.length} report
                      {item.reports.length === 1 ? "" : "s"}
                    </span>
                    {isHidden && (
                      <Badge variant="destructive" className="text-[10px]">
                        Auto-hidden
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    by {rev.author_name} ·{" "}
                    {new Date(rev.created_at).toLocaleDateString("en-GB")}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                  {rev.title && (
                    <span className="ml-2 text-sm font-medium">
                      {rev.title}
                    </span>
                  )}
                </div>

                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                  {rev.body}
                </p>

                {/* Report reasons */}
                <div className="rounded-lg bg-muted/40 p-3 text-xs space-y-1">
                  <p className="font-medium text-muted-foreground">
                    Report reasons:
                  </p>
                  {item.reports.map((r) => (
                    <p key={r.id} className="text-muted-foreground">
                      {r.reason || "(no reason provided)"} —{" "}
                      {new Date(r.created_at).toLocaleDateString("en-GB")}
                    </p>
                  ))}
                </div>

                <div className="flex items-center gap-2 border-t pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs gap-1.5"
                    disabled={resolveMutation.isPending}
                    onClick={() =>
                      resolveMutation.mutate({
                        reviewId: rev.id,
                        action: "dismiss",
                      })
                    }
                  >
                    <Eye className="w-3.5 h-3.5" /> Dismiss reports
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="text-xs gap-1.5"
                    disabled={hideMutation.isPending}
                    onClick={() => hideMutation.mutate(rev.id)}
                  >
                    <EyeOff className="w-3.5 h-3.5" /> Hide review
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
