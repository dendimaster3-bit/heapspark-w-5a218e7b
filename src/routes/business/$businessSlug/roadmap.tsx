import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronUp, MessageSquare, Send } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  getRoadmap,
  castVote,
  postRoadmapComment,
} from "@/lib/widget.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";

const STATUS_LABELS: Record<string, string> = {
  planned: "Planned",
  in_progress: "In progress",
  done: "Done",
};

const STATUS_COLORS: Record<string, string> = {
  planned: "bg-purple-500/10 text-purple-500",
  in_progress: "bg-amber-500/10 text-amber-500",
  done: "bg-emerald-500/10 text-emerald-500",
};

function RoadmapPage() {
  const { businessSlug } = Route.useParams();
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchRoadmap = useServerFn(getRoadmap);
  const voteFn = useServerFn(castVote);
  const commentFn = useServerFn(postRoadmapComment);
  const [authOpen, setAuthOpen] = useState(false);
  const [commenting, setCommenting] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["roadmap", businessSlug],
    queryFn: () => fetchRoadmap({ data: { business_id: businessSlug } }),
    enabled: !!businessSlug,
    staleTime: 1000 * 30,
  });

  const voteMutation = useMutation({
    mutationFn: (id: string) => voteFn({ data: { feedback_id: id } }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["roadmap", businessSlug] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      commentFn({
        data: { feedback_id: id, body, author_name: user?.email || "User" },
      }),
    onSuccess: () => {
      toast.success("Comment posted.");
      setCommenting(null);
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["roadmap", businessSlug] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="container py-24 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container py-24 text-center">
        <SEOHead
          title="Roadmap not found"
          description="This roadmap is not available."
          noIndex
        />
        <h1 className="text-2xl font-bold mb-4">Roadmap not available</h1>
        <p className="text-muted-foreground">
          This business hasn't enabled a public roadmap.
        </p>
      </div>
    );
  }

  const items = data.items || [];

  return (
    <div className="container py-12 max-w-3xl">
      <SEOHead
        title={`${data.business_name} Roadmap | Heapspark`}
        description={`Vote on upcoming features and changes for ${data.business_name}.`}
        canonical={`/business/${data.business_slug}/roadmap`}
        noIndex
      />
      <h1 className="text-2xl font-bold mb-1">{data.business_name} Roadmap</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Vote on what we should build next and join the discussion.
      </p>

      {items.length === 0 ? (
        <Card className="border border-dashed">
          <CardContent className="p-10 text-center">
            <MessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="font-semibold text-sm">No public items yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Check back soon for planned features and updates.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="border shadow-none">
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[item.status]}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </div>
                    <p className="font-semibold text-sm">{item.title}</p>
                    {item.body && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.body}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (!user) {
                        setAuthOpen(true);
                        return;
                      }
                      voteMutation.mutate(item.id);
                    }}
                    className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg border transition-colors shrink-0 ${
                      item.voted
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50 text-muted-foreground"
                    }`}
                  >
                    <ChevronUp className="w-4 h-4" />
                    <span className="text-xs font-semibold">
                      {item.vote_count}
                    </span>
                  </button>
                </div>

                {item.comments.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t">
                    {item.comments.map((c) => (
                      <div key={c.id} className="text-xs">
                        <span className="font-medium text-foreground">
                          {c.author_name || "User"}:{" "}
                        </span>
                        <span className="text-muted-foreground">{c.body}</span>
                      </div>
                    ))}
                  </div>
                )}

                {commenting === item.id ? (
                  <div className="space-y-2">
                    <Textarea
                      rows={2}
                      placeholder="Add your comment…"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="text-xs"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="text-xs h-7"
                        disabled={
                          commentMutation.isPending || !commentText.trim()
                        }
                        onClick={() =>
                          commentMutation.mutate({
                            id: item.id,
                            body: commentText.trim(),
                          })
                        }
                      >
                        <Send className="w-3 h-3" /> Post
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7"
                        onClick={() => {
                          setCommenting(null);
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
                      if (!user) {
                        setAuthOpen(true);
                        return;
                      }
                      setCommenting(item.id);
                      setCommentText("");
                    }}
                  >
                    Comment
                  </button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}

export const Route = createFileRoute("/business/$businessSlug/roadmap")({
  component: RoadmapPage,
});
