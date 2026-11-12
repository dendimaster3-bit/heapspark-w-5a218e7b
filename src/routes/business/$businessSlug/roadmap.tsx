import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, ArrowLeft, Search, Rocket } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getRoadmap,
  castVote,
  postRoadmapComment,
  addRoadmapFeature,
  updateRoadmapItemStatus,
} from "@/lib/widget.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import {
  STATUS_METADATA,
  type StatusKey,
} from "@/components/roadmap/roadmap-shared";
import { RoadmapCard } from "@/components/roadmap/RoadmapCard";
import { AddFeatureDialog } from "@/components/roadmap/AddFeatureDialog";
import { ReleaseNotesBanner } from "@/components/roadmap/ReleaseNotesBanner";

function RoadmapPage() {
  const { businessSlug } = Route.useParams();
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchRoadmap = useServerFn(getRoadmap);
  const voteFn = useServerFn(castVote);
  const commentFn = useServerFn(postRoadmapComment);
  const addFeatureFn = useServerFn(addRoadmapFeature);
  const updateStatusFn = useServerFn(updateRoadmapItemStatus);

  const [authOpen, setAuthOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<StatusKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"upvotes" | "newest">("upvotes");
  const [addFeatureOpen, setAddFeatureOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["roadmap", businessSlug],
    queryFn: () => fetchRoadmap({ data: { business_id: businessSlug } }),
    enabled: !!businessSlug,
    staleTime: 1000 * 30,
    retry: false,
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
        data: {
          feedback_id: id,
          body,
          author_name: user?.user_metadata?.full_name || user?.email || "User",
        },
      }),
    onSuccess: () => {
      toast.success("Comment posted.");
      queryClient.invalidateQueries({ queryKey: ["roadmap", businessSlug] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addFeatureMutation = useMutation({
    mutationFn: (payload: {
      title: string;
      body?: string;
      status: "planned" | "in_progress" | "done";
      target_date?: string;
    }) =>
      addFeatureFn({
        data: {
          business_id: businessSlug,
          title: payload.title,
          body: payload.body,
          status: payload.status,
          target_date: payload.target_date,
        },
      }),
    onSuccess: () => {
      toast.success("Feature added to roadmap!");
      setAddFeatureOpen(false);
      queryClient.invalidateQueries({ queryKey: ["roadmap", businessSlug] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "planned" | "in_progress" | "done";
    }) => updateStatusFn({ data: { feedback_id: id, status } }),
    onSuccess: () => {
      toast.success("Status updated!");
      queryClient.invalidateQueries({ queryKey: ["roadmap", businessSlug] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const items = data?.items || [];
  const isOwner = !!data?.is_owner;

  const shippedItems = useMemo(
    () => items.filter((i) => i.status === "done"),
    [items],
  );

  const counts = useMemo(() => {
    const res = { all: items.length, planned: 0, in_progress: 0, done: 0 };
    for (const item of items) {
      if (item.status === "planned") res.planned++;
      else if (item.status === "in_progress") res.in_progress++;
      else if (item.status === "done") res.done++;
    }
    return res;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        if (activeTab !== "all" && item.status !== activeTab) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchBody = item.body?.toLowerCase().includes(q) ?? false;
          if (!matchTitle && !matchBody) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "upvotes") {
          return b.vote_count - a.vote_count;
        }
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      });
  }, [items, activeTab, searchQuery, sortBy]);

  if (isLoading) {
    return (
      <div className="container py-24 flex items-center justify-center min-h-[50vh]">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!data || isError) {
    return (
      <div className="container py-24 text-center max-w-md mx-auto">
        <SEOHead
          title="Roadmap not found | Heapspark"
          description="This roadmap is not available."
          noIndex
        />
        <Rocket className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Roadmap not available</h1>
        <p className="text-muted-foreground text-sm mb-6">
          This business does not exist, is not yet active, or has not published
          a roadmap yet.
        </p>
        <Button asChild variant="outline">
          <Link to={`/business/${businessSlug}`}>Back to profile</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${data.business_name} Product Roadmap & Feature Voting | Heapspark`}
        description={`Vote on upcoming features, suggest enhancements and track what's live for ${data.business_name}.`}
        canonical={`/business/${data.business_slug}/roadmap`}
      />

      {/* Top Breadcrumb Bar */}
      <div className="border-b bg-card/40 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-6xl py-3 flex items-center justify-between gap-4">
          <Link
            to={`/business/${data.business_slug}`}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {data.business_name}
          </Link>
          <div className="flex items-center gap-2">
            {isOwner && (
              <Button
                size="sm"
                onClick={() => setAddFeatureOpen(true)}
                className="gap-1.5 text-xs font-semibold h-8"
              >
                <Plus className="w-3.5 h-3.5" /> Add feature
              </Button>
            )}
            {!user && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAuthOpen(true)}
                className="text-xs h-8"
              >
                Sign in to vote
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-8 md:py-12">
        {/* Release notes banner for recently shipped features */}
        <ReleaseNotesBanner
          shippedItems={shippedItems}
          businessName={data.business_name}
        />

        {/* Header Hero Section matching Ideas Portal */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                <Rocket className="w-3.5 h-3.5" />
                <span>Feature Roadmap</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {data.business_name} Roadmap
              </h1>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                See what the team is working on next. Vote on upcoming features
                you're excited about, leave comments, and follow releases as
                they go live.
              </p>
            </div>

            {/* Quick summary stats */}
            <div className="flex items-center gap-2 shrink-0">
              {(["planned", "in_progress", "done"] as const).map((st) => {
                const meta = STATUS_METADATA[st];
                return (
                  <button
                    key={st}
                    onClick={() => setActiveTab(st)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all ${
                      activeTab === st
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${meta.indicatorClass}`}
                    />
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground leading-none">
                        {meta.label}
                      </p>
                      <p className="text-sm font-bold text-foreground leading-tight mt-0.5">
                        {counts[st]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Bar: Tabs + Search + Sort */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === "all"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                All Ideas ({counts.all})
              </button>
              {(["planned", "in_progress", "done"] as const).map((st) => {
                const meta = STATUS_METADATA[st];
                const isActive = activeTab === st;
                return (
                  <button
                    key={st}
                    onClick={() => setActiveTab(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-muted/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? "bg-primary-foreground" : meta.indicatorClass
                      }`}
                    />
                    {meta.label} ({counts[st]})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  placeholder="Search features…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-xs bg-card"
                />
              </div>
              <Select
                value={sortBy}
                onValueChange={(v) => setSortBy(v as "upvotes" | "newest")}
              >
                <SelectTrigger className="h-8 text-xs w-32 bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upvotes" className="text-xs">
                    Most Upvoted
                  </SelectItem>
                  <SelectItem value="newest" className="text-xs">
                    Recently Added
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Feature List */}
        {filteredItems.length === 0 ? (
          <Card className="border border-dashed bg-card/50">
            <CardContent className="p-12 text-center max-w-sm mx-auto">
              <Rocket className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="font-semibold text-base">
                {searchQuery
                  ? "No matching features"
                  : "No features listed yet"}
              </p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                {searchQuery
                  ? "Try searching for a different keyword or clear the search filter."
                  : isOwner
                    ? "As the business owner, you can post the next features your team plans to build."
                    : "Check back soon as the team adds upcoming ideas and roadmap items."}
              </p>
              {isOwner && !searchQuery && (
                <Button
                  size="sm"
                  onClick={() => setAddFeatureOpen(true)}
                  className="gap-1.5 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add first feature
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3.5">
            {filteredItems.map((item) => (
              <RoadmapCard
                key={item.id}
                item={item}
                isOwner={isOwner}
                isLoggedIn={!!user}
                onRequireAuth={() => setAuthOpen(true)}
                onVote={(id) => voteMutation.mutate(id)}
                isVoting={voteMutation.isPending}
                onUpdateStatus={(id, status) =>
                  updateStatusMutation.mutate({ id, status })
                }
                onAddComment={(id, body) =>
                  commentMutation.mutate({ id, body })
                }
                isCommenting={commentMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>

      <AddFeatureDialog
        open={addFeatureOpen}
        onOpenChange={setAddFeatureOpen}
        businessName={data.business_name}
        isPending={addFeatureMutation.isPending}
        onSubmit={(payload) => addFeatureMutation.mutate(payload)}
      />

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}

export const Route = createFileRoute("/business/$businessSlug/roadmap")({
  component: RoadmapPage,
});
