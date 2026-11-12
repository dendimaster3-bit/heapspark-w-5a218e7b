import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  MessageSquare,
  Send,
  ChevronUp,
  GripVertical,
  ExternalLink,
  Mail,
  User as UserIcon,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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

  const [activeItem, setActiveItem] = useState<FeedbackBoardItem | null>(null);
  const [commentText, setCommentText] = useState("");
  const commentMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      commentFn({ data: { feedback_id: id, body } }),
    onSuccess: () => {
      toast.success("Reply sent to customer via dashboard & email.");
      setCommentText("");
      queryClient.invalidateQueries({
        queryKey: ["owner-feedback", businessId],
      });
      // Update activeItem modal replies
      if (activeItem) {
        setActiveItem((prev) =>
          prev
            ? {
                ...prev,
                comments: [
                  ...prev.comments,
                  {
                    id: String(Date.now()),
                    user_id: null,
                    author_name: "You (Business)",
                    body: commentText.trim(),
                    created_at: new Date().toISOString(),
                  },
                ],
              }
            : null,
        );
      }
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
                      className="border shadow-none cursor-pointer hover:border-primary/50 transition-colors"
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        setDragId(item.id);
                      }}
                      onDragEnd={() => setDragId(null)}
                      onClick={() => {
                        setActiveItem(item);
                        setCommentText("");
                      }}
                    >
                      <CardContent className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <Badge variant="outline" className="text-[10px]">
                            {TYPE_LABELS[item.type] || item.type}
                          </Badge>
                          <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                        </div>
                        <p className="text-sm font-medium leading-snug hover:text-primary transition-colors">
                          {item.title}
                        </p>
                        {item.body && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.body}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                          <span className="inline-flex items-center gap-0.5">
                            <ChevronUp className="w-3 h-3" /> {item.vote_count}
                          </span>
                          <span>·</span>
                          <span className="font-medium text-foreground">
                            {item.author_name ||
                              (item.email ? item.email.split("@")[0] : "Guest")}
                          </span>
                        </div>

                        {/* Customer Email & Reply CTA button */}
                        <div className="flex items-center justify-between pt-1 border-t border-border/30 text-[11px]">
                          <span className="text-muted-foreground truncate max-w-[140px]">
                            {item.email || "Guest"}
                          </span>
                          <span className="text-primary font-medium hover:underline inline-flex items-center gap-1">
                            {item.comments && item.comments.length > 0
                              ? `${item.comments.length} replies · View`
                              : "Reply →"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail & Reply Pop-up Dialog */}
      <Dialog
        open={!!activeItem}
        onOpenChange={(open) => {
          if (!open) {
            setActiveItem(null);
            setCommentText("");
          }
        }}
      >
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          {activeItem && (
            <div className="space-y-5">
              <DialogHeader className="text-left space-y-1.5 border-b pb-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">
                    {TYPE_LABELS[activeItem.type] || activeItem.type}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <ChevronUp className="w-3.5 h-3.5 text-primary" />
                      {activeItem.vote_count} votes
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        COLUMNS.find((c) => c.key === activeItem.status)
                          ?.color || ""
                      }`}
                    >
                      {COLUMNS.find((c) => c.key === activeItem.status)
                        ?.label || activeItem.status}
                    </span>
                  </div>
                </div>
                <DialogTitle className="text-lg font-bold leading-snug">
                  {activeItem.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Submitted on{" "}
                  {new Date(activeItem.created_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </DialogDescription>
              </DialogHeader>

              {/* Customer / Submitter info banner */}
              <div className="rounded-lg bg-muted/60 p-3.5 border text-xs space-y-2">
                <div className="font-semibold text-foreground flex items-center gap-1.5 text-xs">
                  <UserIcon className="w-3.5 h-3.5 text-primary" />
                  Customer Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                  <div>
                    <span className="text-foreground/70">Name: </span>
                    <span className="font-medium text-foreground">
                      {activeItem.author_name || "Guest"}
                    </span>
                  </div>
                  <div>
                    <span className="text-foreground/70">Email: </span>
                    {activeItem.email ? (
                      <a
                        href={`mailto:${activeItem.email}`}
                        className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                      >
                        <Mail className="w-3 h-3" />
                        {activeItem.email}
                      </a>
                    ) : (
                      <span className="italic">Not provided</span>
                    )}
                  </div>
                  {activeItem.page_url && (
                    <div className="sm:col-span-2 truncate">
                      <span className="text-foreground/70">Page URL: </span>
                      <a
                        href={activeItem.page_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline inline-flex items-center gap-1 truncate max-w-full"
                      >
                        {activeItem.page_url}
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Description body */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Description
                </h4>
                <div className="rounded-lg border bg-card p-3.5 text-sm whitespace-pre-line leading-relaxed">
                  {activeItem.body || (
                    <span className="text-muted-foreground italic">
                      No additional details provided.
                    </span>
                  )}
                </div>
              </div>

              {/* Conversation thread */}
              <div className="space-y-3 pt-2 border-t">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-primary" />
                  Conversation ({activeItem.comments?.length || 0})
                </h4>

                {activeItem.comments && activeItem.comments.length > 0 ? (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {activeItem.comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-lg p-3 text-xs bg-muted/50 border space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-primary">
                            {c.author_name || "Business"}
                          </span>
                          <span className="text-muted-foreground">
                            {new Date(c.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </span>
                        </div>
                        <p className="text-foreground whitespace-pre-line text-sm">
                          {c.body}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No replies sent yet. Use the form below to message the
                    customer.
                  </p>
                )}

                {/* Reply box */}
                <div className="space-y-2 pt-2">
                  <Textarea
                    rows={3}
                    placeholder={`Reply to ${activeItem.author_name || "the customer"}… (they will see this in their dashboard and receive an email notification)`}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="text-sm"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted-foreground">
                      Replies trigger in-app & email notification to the
                      customer.
                    </span>
                    <Button
                      size="sm"
                      className="gap-1.5"
                      disabled={
                        commentMutation.isPending || !commentText.trim()
                      }
                      onClick={() =>
                        commentMutation.mutate({
                          id: activeItem.id,
                          body: commentText.trim(),
                        })
                      }
                    >
                      <Send className="w-3.5 h-3.5" />
                      {commentMutation.isPending ? "Sending…" : "Send Reply"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
