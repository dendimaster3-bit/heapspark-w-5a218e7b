import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { MessageSquare, ChevronUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { getMyFeedback } from "@/lib/widget.functions";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-500",
  planned: "bg-purple-500/10 text-purple-500",
  in_progress: "bg-amber-500/10 text-amber-500",
  done: "bg-emerald-500/10 text-emerald-500",
  declined: "bg-muted text-muted-foreground",
};

const TYPE_LABELS: Record<string, string> = {
  report_issue: "Issue",
  request_feature: "Feature request",
  share_feedback: "Feedback",
};

export function MyFeedbackDashboard() {
  const fetchMyFeedback = useServerFn(getMyFeedback);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["my-feedback"],
    queryFn: () => fetchMyFeedback(),
    staleTime: 1000 * 30,
  });

  if (isLoading) {
    return (
      <div className="h-40 flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <DashboardEmptyState
        title="No feedback submitted"
        description="Feedback you submit through business feedback widgets will appear here, with status updates and replies."
        ctaLabel="Browse directory"
        ctaTo="/directory"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" /> My feedback
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everything you've submitted to businesses, with status and replies.
        </p>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <Card key={item.id} className="border shadow-none">
            <CardContent className="p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <Link
                    to={`/business/${item.business_slug}`}
                    className="font-semibold text-sm hover:text-primary"
                  >
                    {item.business_name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {TYPE_LABELS[item.type] || item.type}
                  </Badge>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[item.status] || ""}`}
                  >
                    {item.status.replace("_", " ")}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
                    <ChevronUp className="w-3 h-3" /> {item.vote_count}
                  </span>
                </div>
              </div>
              <p className="font-medium text-sm">{item.title}</p>
              {item.body && (
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {item.body}
                </p>
              )}
              {item.comments.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t">
                  {item.comments.map((c) => (
                    <div
                      key={c.id}
                      className="text-xs bg-muted/40 rounded-lg p-2"
                    >
                      <span className="font-medium text-foreground">
                        {c.author_name || "Business"}:{" "}
                      </span>
                      <span className="text-muted-foreground">{c.body}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
