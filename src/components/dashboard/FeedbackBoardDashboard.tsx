import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquare, Send, ChevronUp, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { getMyBusinesses } from "@/lib/directory.functions";
import {
  getOwnerFeedback,
  setFeedbackStatus,
  postOwnerFeedbackComment,
  type FeedbackBoardItem,
} from "@/lib/widget.functions";
import { toast } from "sonner";

const COLUMNS = [
  { key: "new", label: "New", color: "bg-blue-500/10 text-blue-500" },
  {
    key: "planned",
    label: "Planned",
    color: "bg-purple-500/10 text-purple-500",
  },
  {
    key: "in_progress",
    label: "In progress",
    color: "bg-amber-500/10 text-amber-500",
  },
  { key: "done", label: "Done", color: "bg-emerald-500/10 text-emerald-500" },
  {
    key: "declined",
    label: "Declined",
    color: "bg-muted text-muted-foreground",
  },
];

const TYPE_LABELS: Record<string, string> = {
  report_issue: "Issue",
  request_feature: "Feature",
  share_feedback: "Feedback",
};

export function FeedbackBoardDashboard() {
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const fetchFeedback = useServerFn(getOwnerFeedback);
  const statusFn = useServerFn(setFeedbackStatus);
  const commentFn = useServerFn(postOwnerFeedbackComment);
  const queryClient = useQueryClient();

  const { data: businesses = [] } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchBusinesses(),
    staleTime: 1000 * 60,
  });

  const [selectedId, setSelectedId] = useState<string>("");
  const businessId =
    selectedId || (businesses[0] as { id: string } | undefined)?.id || "";

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["owner-feedback", businessId],
    queryFn: () => fetchFeedback({ data: { business_id: businessId } }),
    enabled: !!businessId,
    staleTime: 1000 * 30,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      statusFn({ data: { feedback_id: id, status: status as never } }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["owner-feedback", businessId],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [commentingId, setCommentingId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const commentMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      commentFn({ data: { feedback_id: id, body } }),
    onSuccess: () => {
      toast.success("Reply posted.");
      setCommentingId(null);
      setCommentText("");
      queryClient.invalidateQueries({
        queryKey: ["owner-feedback", businessId],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [dragId, setDragId] = useState<string | null>(null);

  if (businesses.length === 0) {
    return (
      <DashboardEmptyState
        title="No feedback yet"
        description="List a business and install the feedback widget to start collecting feature requests, issues and feedback."
        ctaLabel="List your business"
        ctaTo="/for-businesses"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" /> Feedback board
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Drag cards between columns to update status. Reply to your customers
            inline.
          </p>
        </div>
        {businesses.length > 1 && (
          <select
            value={businessId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="text-sm rounded-md border border-input bg-background px-3 py-2 max-w-[200px]"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <DashboardEmptyState
          title="No feedback yet"
          description="Feedback submitted through your widget will appear here. Share your widget link to start collecting."
        />
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {COLUMNS.map((col) => {
            const colItems = items.filter((i) => i.status === col.key);
            return (
              <div
                key={col.key}
                className="flex-1 min-w-[260px] max-w-[320px]"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragId) {
                    statusMutation.mutate({ id: dragId, status: col.key });
                    setDragId(null);
                  }
                }}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.color}`}
                    >
                      {col.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {colItems.length}
                    </span>
                  </div>
                </div>
                <div className="space-y-3 min-h-[100px]">
                  {colItems.map((item) => (
                    <Card
                      key={item.id}
                      className="border shadow-none cursor-grab active:cursor-grabbing"
                      draggable
                      onDragStart={() => setDragId(item.id)}
                      onDragEnd={() => setDragId(null)}
                    >
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <Badge variant="outline" className="text-[10px]">
                            {TYPE_LABELS[item.type] || item.type}
                          </Badge>
                          <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                        </div>
                        <p className="text-sm font-medium leading-snug">
                          {item.title}
                        </p>
                        {item.body && (
                          <p className="text-xs text-muted-foreground line-clamp-3">
                            {item.body}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                          <span className="inline-flex items-center gap-0.5">
                            <ChevronUp className="w-3 h-3" /> {item.vote_count}
                          </span>
                          <span>·</span>
                          <span className="font-medium text-foreground/90">
                            {item.author_name ||
                              (item.email ? item.email.split("@")[0] : "Guest")}
                          </span>
                          {item.email && (
                            <span className="text-muted-foreground text-[10px] truncate max-w-[150px]">
                              ({item.email})
                            </span>
                          )}
                        </div>

                        {/* Existing replies */}
                        {item.comments && item.comments.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-border/40">
                            {item.comments.map((c) => (
                              <div
                                key={c.id}
                                className="text-[11px] bg-muted/50 rounded-md p-2 space-y-0.5 border border-border/30"
                              >
                                <span className="font-semibold text-primary">
                                  {c.author_name || "Owner"}:
                                </span>{" "}
                                <span className="text-foreground/90">
                                  {c.body}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {item.comments.length > 0 && (
                          <div className="space-y-1.5 pt-1 border-t">
                            {item.comments.map((c) => (
                              <div key={c.id} className="text-xs">
                                <span className="font-medium text-foreground">
                                  {c.author_name || "User"}:{" "}
                                </span>
                                <span className="text-muted-foreground">
                                  {c.body}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {commentingId === item.id ? (
                          <div className="space-y-2 pt-1">
                            <Textarea
                              rows={2}
                              placeholder="Reply to this customer…"
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              className="text-xs"
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                className="text-xs h-7"
                                disabled={
                                  commentMutation.isPending ||
                                  !commentText.trim()
                                }
                                onClick={() =>
                                  commentMutation.mutate({
                                    id: item.id,
                                    body: commentText.trim(),
                                  })
                                }
                              >
                                <Send className="w-3 h-3" /> Send
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-xs h-7"
                                onClick={() => {
                                  setCommentingId(null);
                                  setCommentText("");
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <button
                            className="text-[11px] text-primary hover:underline"
                            onClick={() => {
                              setCommentingId(item.id);
                              setCommentText("");
                            }}
                          >
                            Reply
                          </button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
