import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useParams, Link } from "@/lib/router-compat";
import {
  ArrowUp,
  ArrowLeft,
  Rocket,
  Building2,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  getLaunchBySlug,
  getLaunchComments,
  upvoteLaunchFn,
  unupvoteLaunchFn,
  addLaunchCommentFn,
  type PublicLaunch,
  type LaunchCommentRow,
} from "@/lib/launch.functions";
import { timeAgo } from "@/lib/launch.shared";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/launchpad/$launchSlug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ["launch", params.launchSlug],
      queryFn: () => getLaunchBySlug({ data: { slug: params.launchSlug } }),
      staleTime: 1000 * 60,
    });
    if (!data) throw notFound();
  },
  component: LaunchDetailPage,
});

function LaunchDetailPage() {
  const { launchSlug } = useParams();
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchLaunch = useServerFn(getLaunchBySlug);
  const fetchComments = useServerFn(getLaunchComments);
  const upvote = useServerFn(upvoteLaunchFn);
  const unupvote = useServerFn(unupvoteLaunchFn);
  const addComment = useServerFn(addLaunchCommentFn);
  const [authOpen, setAuthOpen] = useState(false);
  const [commentBody, setCommentBody] = useState("");

  const { data: launch, isLoading } = useQuery({
    queryKey: ["launch", launchSlug],
    queryFn: () => fetchLaunch({ data: { slug: launchSlug! } }),
    enabled: !!launchSlug,
    staleTime: 1000 * 60,
  });

  const { data: comments } = useQuery({
    queryKey: ["launch-comments", launchSlug],
    queryFn: () => fetchComments({ data: { launch_id: launch?.id ?? "" } }),
    enabled: !!launch?.id,
    staleTime: 1000 * 30,
  });

  const upvoteMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error("Please sign in to upvote.");
      if (!launch) throw new Error("Launch not found.");
      if (launch.has_upvoted) {
        return unupvote({ data: { launch_id: launch.id } });
      }
      return upvote({ data: { launch_id: launch.id } });
    },
    onMutate: () => {
      queryClient.setQueryData<PublicLaunch>(["launch", launchSlug], (old) =>
        old
          ? {
              ...old,
              has_upvoted: !old.has_upvoted,
              upvote_count: old.has_upvoted
                ? Math.max(old.upvote_count - 1, 0)
                : old.upvote_count + 1,
            }
          : old,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["launch", launchSlug] });
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
      queryClient.invalidateQueries({ queryKey: ["launch", launchSlug] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error("Please sign in to comment.");
      if (!launch) throw new Error("Launch not found.");
      if (!commentBody.trim()) throw new Error("Comment cannot be empty.");
      return addComment({
        data: { launch_id: launch.id, body: commentBody.trim() },
      });
    },
    onSuccess: () => {
      setCommentBody("");
      queryClient.invalidateQueries({
        queryKey: ["launch-comments", launchSlug],
      });
      toast.success("Comment added.");
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
    },
  });

  if (isLoading) {
    return (
      <div className="container py-24 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const l = launch as PublicLaunch | null | undefined;

  if (!l) {
    return (
      <div className="container py-24 text-center">
        <SEOHead
          title="Launch not found | Heapspark"
          description="This launch could not be found."
          noIndex
        />
        <h1 className="text-2xl font-bold mb-4">Launch not found</h1>
        <p className="text-muted-foreground mb-6">
          This launch may have been removed or is not yet live.
        </p>
        <Button asChild>
          <Link to="/launchpad">Back to Launchpad</Link>
        </Button>
      </div>
    );
  }

  const commentList = (comments ?? []) as LaunchCommentRow[];

  return (
    <div className="container py-10 max-w-4xl">
      <SEOHead
        title={`${l.name} — Launchpad | Heapspark`}
        description={l.tagline}
        canonical={`/launchpad/${l.slug}`}
        ogImage={l.logo ?? undefined}
      />
      <Link
        to="/launchpad"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Launchpad
      </Link>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <button
              onClick={() => upvoteMutation.mutate()}
              className={`flex flex-col items-center justify-center w-16 shrink-0 rounded-xl border-2 py-3 transition-colors ${
                l.has_upvoted
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50 text-muted-foreground hover:text-primary"
              }`}
              aria-label={l.has_upvoted ? "Remove upvote" : "Upvote"}
            >
              <ArrowUp className="w-6 h-6" />
              <span className="text-lg font-bold">{l.upvote_count}</span>
            </button>
            {l.logo ? (
              <img
                src={l.logo}
                alt={l.name}
                className="w-14 h-14 rounded-xl object-cover bg-muted shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shrink-0">
                {l.name.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold">{l.name}</h1>
              <p className="text-muted-foreground">{l.tagline}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Rocket className="w-3.5 h-3.5" /> Launched{" "}
                  {new Date(l.launch_date).toLocaleDateString("en-MU", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span>by {l.maker_name ?? "Anonymous"}</span>
                {l.business_slug && (
                  <Link
                    to={`/business/${l.business_slug}`}
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    <Building2 className="w-3.5 h-3.5" /> {l.business_name}
                  </Link>
                )}
                {l.url && (
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Visit
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {(l.contact_email || l.contact_whatsapp) && (
        <Card className="mb-6">
          <CardContent className="p-5">
            <h3 className="font-semibold mb-3">Contact information</h3>
            <div className="space-y-2 text-sm">
              {l.contact_email && (
                <a
                  href={`mailto:${l.contact_email}`}
                  className="flex items-center gap-2 text-primary hover:underline"
                >
                  <span className="text-muted-foreground">Email:</span>
                  {l.contact_email}
                </a>
              )}
              {l.contact_whatsapp && (
                <a
                  href={`https://wa.me/${l.contact_whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-emerald-600 hover:underline"
                >
                  <span className="text-muted-foreground">WhatsApp:</span>
                  {l.contact_whatsapp}
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {l.images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {l.images.slice(0, 4).map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${l.name} screenshot ${i + 1}`}
              className="w-full aspect-video rounded-lg object-cover bg-muted"
            />
          ))}
        </div>
      )}

      <Card className="mb-6">
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-3">About this launch</h2>
          <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {l.description}
          </p>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
          <MessageSquare className="w-5 h-5" /> Comments ({commentList.length})
        </h2>
        <Card className="mb-4">
          <CardContent className="p-4 space-y-3">
            {!session ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Please sign in to join the discussion.
                </p>
                <Button size="sm" onClick={() => setAuthOpen(true)}>
                  Sign in / Sign up
                </Button>
              </div>
            ) : (
              <>
                <Textarea
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Share your thoughts…"
                  maxLength={2000}
                  rows={3}
                />
                <Button
                  size="sm"
                  onClick={() => commentMutation.mutate()}
                  disabled={commentMutation.isPending || !commentBody.trim()}
                >
                  Post comment
                </Button>
              </>
            )}
          </CardContent>
        </Card>
        {commentList.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No comments yet. Be the first to comment.
          </p>
        ) : (
          <div className="space-y-3">
            {commentList.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm">
                      {c.author_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {timeAgo(c.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {c.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}

export default LaunchDetailPage;
