import { useState } from "react";
import { ChevronUp, MessageSquare, Send, Check } from "lucide-react";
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
import type { RoadmapItem } from "@/lib/roadmap.server";
import { STATUS_METADATA } from "./roadmap-shared";

export interface RoadmapCardProps {
  item: RoadmapItem;
  isOwner: boolean;
  isLoggedIn: boolean;
  onRequireAuth: () => void;
  onVote: (id: string) => void;
  isVoting: boolean;
  onUpdateStatus: (
    id: string,
    status: "planned" | "in_progress" | "done",
  ) => void;
  onDeleteFeature?: (id: string) => void;
  onAddComment: (id: string, body: string) => void;
  isCommenting: boolean;
}

export function RoadmapCard({
  item,
  isOwner,
  isLoggedIn,
  onRequireAuth,
  onVote,
  isVoting,
  onUpdateStatus,
  onDeleteFeature,
  onAddComment,
  isCommenting,
}: RoadmapCardProps) {
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [commentText, setCommentText] = useState("");

  const meta = STATUS_METADATA[item.status] || STATUS_METADATA.planned;
  const isDone = item.status === "done";

  const handleVoteClick = () => {
    if (!isLoggedIn) {
      onRequireAuth();
      return;
    }
    onVote(item.id);
  };

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    onAddComment(item.id, commentText.trim());
    setCommentText("");
    setShowCommentBox(false);
  };

  return (
    <Card className="border bg-card hover:border-primary/40 transition-colors shadow-none overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          {/* Left Upvote Box */}
          <button
            onClick={handleVoteClick}
            disabled={isVoting}
            className={`flex flex-col items-center justify-center min-w-[54px] w-14 py-2 px-1 rounded-xl border transition-all select-none shrink-0 ${
              item.voted
                ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20 scale-[1.02]"
                : "border-border bg-muted/30 hover:bg-muted/70 hover:border-primary/50 text-muted-foreground"
            }`}
            title={item.voted ? "Click to remove upvote" : "Upvote feature"}
          >
            <ChevronUp
              className={`w-5 h-5 transition-transform ${
                item.voted ? "stroke-[2.5]" : ""
              }`}
            />
            <span className="text-xs font-bold leading-none mt-0.5">
              {item.vote_count}
            </span>
            <span className="text-[9px] uppercase tracking-wider font-semibold opacity-80 mt-0.5">
              {item.voted ? "Voted" : "Upvote"}
            </span>
          </button>

          {/* Main Feature Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.pillClass}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${meta.indicatorClass}`}
                />
                {meta.badgeText}
              </span>

              {item.target_date && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  Target: {item.target_date}
                </span>
              )}

              <span className="text-[11px] text-muted-foreground">
                Added{" "}
                {new Date(item.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>

              {/* Owner quick status dropdown */}
              {isOwner && (
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground hidden sm:inline">
                    Status:
                  </span>
                  <Select
                    value={item.status}
                    onValueChange={(val) =>
                      onUpdateStatus(
                        item.id,
                        val as "planned" | "in_progress" | "done",
                      )
                    }
                  >
                    <SelectTrigger className="h-6 text-[10px] px-2 w-28 bg-muted/40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planned" className="text-xs">
                        Planned
                      </SelectItem>
                      <SelectItem value="in_progress" className="text-xs">
                        In Progress
                      </SelectItem>
                      <SelectItem value="done" className="text-xs">
                        Mark as Live
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <h3 className="font-semibold text-base text-foreground tracking-tight">
              {item.title}
            </h3>

            {item.body && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 whitespace-pre-line leading-relaxed">
                {item.body}
              </p>
            )}

            {/* Comments footer */}
            <div className="mt-3 flex items-center gap-3 pt-2.5 border-t border-border/60">
              <button
                onClick={() => {
                  if (!isLoggedIn) {
                    onRequireAuth();
                    return;
                  }
                  setShowCommentBox((prev) => !prev);
                  setCommentText("");
                }}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>
                  {item.comments.length === 0
                    ? "Add comment"
                    : `${item.comments.length} comment${
                        item.comments.length === 1 ? "" : "s"
                      }`}
                </span>
              </button>

              {isDone && (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium ml-auto">
                  <Check className="w-3 h-3 stroke-[2.5]" /> This feature is
                  live!
                </span>
              )}
            </div>

            {/* Existing comments thread */}
            {item.comments.length > 0 && (
              <div className="mt-3 space-y-2 bg-muted/30 p-3 rounded-lg border border-border/50">
                {item.comments.map((c) => (
                  <div key={c.id} className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {c.author_name || "Community member"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(c.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-0.5">{c.body}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Inline comment form */}
            {showCommentBox && (
              <div className="mt-3 space-y-2 pt-2 border-t border-border/60">
                <Textarea
                  rows={2}
                  placeholder="Write a comment or share your thoughts on this feature…"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="text-xs bg-background"
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs h-7"
                    onClick={() => {
                      setShowCommentBox(false);
                      setCommentText("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="text-xs h-7 gap-1"
                    disabled={isCommenting || !commentText.trim()}
                    onClick={handlePostComment}
                  >
                    <Send className="w-3 h-3" /> Post comment
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
