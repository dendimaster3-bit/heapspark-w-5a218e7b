import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Map,
  Plus,
  Trash2,
  ExternalLink,
  MessageSquare,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getMyBusinesses } from "@/lib/directory.functions";
import {
  getRoadmap,
  addRoadmapFeature,
  updateRoadmapItemStatus,
  removeRoadmapFeature,
  type RoadmapItem,
} from "@/lib/widget.functions";
import { AddFeatureDialog } from "@/components/roadmap/AddFeatureDialog";
import {
  STATUS_METADATA,
  type StatusKey,
} from "@/components/roadmap/roadmap-shared";

export function RoadmapDashboard() {
  const [activeTab, setActiveTab] = useState<"all" | StatusKey>("all");
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>("");
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Fetch owner businesses
  const fetchBusinessesFn = useServerFn(getMyBusinesses);
  const { data: businesses, isLoading: isLoadingBusinesses } = useQuery({
    queryKey: ["myBusinesses"],
    queryFn: () => fetchBusinessesFn(),
  });

  const activeBusiness =
    businesses?.find((b: { id: string }) => b.id === selectedBusinessId) ||
    businesses?.[0];

  const currentBusinessId = activeBusiness?.id;
  const currentBusinessSlug = activeBusiness?.slug;

  // Fetch roadmap items for current business
  const fetchRoadmapFn = useServerFn(getRoadmap);
  const {
    data: roadmapData,
    isLoading: isLoadingRoadmap,
    refetch,
  } = useQuery({
    queryKey: ["roadmapItems", currentBusinessId],
    queryFn: () =>
      currentBusinessId
        ? fetchRoadmapFn({ data: { business_id: currentBusinessId } })
        : null,
    enabled: !!currentBusinessId,
  });

  const items = roadmapData?.items || [];

  // Mutations
  const addFeatureFn = useServerFn(addRoadmapFeature);
  const addMutation = useMutation({
    mutationFn: (values: {
      title: string;
      body?: string;
      status: "planned" | "in_progress" | "done";
      target_date?: string;
    }) => {
      if (!currentBusinessId) throw new Error("No business selected");
      return addFeatureFn({
        data: {
          business_id: currentBusinessId,
          title: values.title,
          body: values.body,
          status: values.status,
          target_date: values.target_date,
        },
      });
    },
    onSuccess: () => {
      toast.success("Feature added to roadmap!");
      setIsAddOpen(false);
      refetch();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add feature");
    },
  });

  const updateStatusFn = useServerFn(updateRoadmapItemStatus);
  const updateStatusMutation = useMutation({
    mutationFn: (vars: {
      id: string;
      status: "planned" | "in_progress" | "done";
    }) =>
      updateStatusFn({ data: { feedback_id: vars.id, status: vars.status } }),
    onSuccess: () => {
      toast.success("Status updated!");
      refetch();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update status");
    },
  });

  const removeFeatureFn = useServerFn(removeRoadmapFeature);
  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeFeatureFn({ data: { feedback_id: id } }),
    onSuccess: () => {
      toast.success("Feature removed from roadmap.");
      refetch();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete feature");
    },
  });

  // Filter items
  const filteredItems = items.filter((it: RoadmapItem) => {
    if (activeTab === "all") return true;
    return it.status === activeTab;
  });

  const plannedCount = items.filter(
    (i: RoadmapItem) => i.status === "planned",
  ).length;
  const inProgressCount = items.filter(
    (i: RoadmapItem) => i.status === "in_progress",
  ).length;
  const doneCount = items.filter(
    (i: RoadmapItem) => i.status === "done",
  ).length;

  if (isLoadingBusinesses) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading businesses...
      </div>
    );
  }

  if (!businesses || businesses.length === 0) {
    return (
      <div className="p-8 text-center max-w-md mx-auto">
        <Map className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
        <h2 className="text-lg font-semibold text-foreground">
          No Business Found
        </h2>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          List your business on Heapspark first to unlock your public roadmap
          and feature voting.
        </p>
        <Button asChild>
          <Link to="/for-businesses">List Your Business</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Map className="w-6 h-6 text-primary" />
              Feature Roadmap
            </h1>
            <Badge
              variant="outline"
              className="text-xs border-primary/40 text-primary"
            >
              Public Portal
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Publish upcoming features you're working on. Customers can upvote
            and follow releases on your public roadmap.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {businesses.length > 1 && (
            <Select
              value={currentBusinessId}
              onValueChange={(val) => setSelectedBusinessId(val)}
            >
              <SelectTrigger className="w-48 text-xs bg-card">
                <SelectValue placeholder="Select business" />
              </SelectTrigger>
              <SelectContent>
                {businesses.map((b: { id: string; name: string }) => (
                  <SelectItem key={b.id} value={b.id} className="text-xs">
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {currentBusinessSlug && (
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1.5"
              asChild
            >
              <a
                href={`/business/${currentBusinessSlug}/roadmap`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
                View Public Roadmap
              </a>
            </Button>
          )}

          <Button
            size="sm"
            className="text-xs gap-1.5"
            onClick={() => setIsAddOpen(true)}
            disabled={!currentBusinessId}
          >
            <Plus className="w-4 h-4" /> Add Feature
          </Button>
        </div>
      </div>

      {/* Stats Counter Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Planned
              </p>
              <p className="text-2xl font-bold text-foreground mt-0.5">
                {plannedCount}
              </p>
            </div>
            <span className="w-3 h-3 rounded-full bg-purple-500 shadow-sm" />
          </CardContent>
        </Card>
        <Card className="border bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                In Progress
              </p>
              <p className="text-2xl font-bold text-foreground mt-0.5">
                {inProgressCount}
              </p>
            </div>
            <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm" />
          </CardContent>
        </Card>
        <Card className="border bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Live / Released
              </p>
              <p className="text-2xl font-bold text-foreground mt-0.5">
                {doneCount}
              </p>
            </div>
            <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" />
          </CardContent>
        </Card>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as "all" | StatusKey)}
        >
          <TabsList className="bg-muted/40">
            <TabsTrigger value="all" className="text-xs">
              All ({items.length})
            </TabsTrigger>
            <TabsTrigger value="planned" className="text-xs">
              Planned ({plannedCount})
            </TabsTrigger>
            <TabsTrigger value="in_progress" className="text-xs">
              In Progress ({inProgressCount})
            </TabsTrigger>
            <TabsTrigger value="done" className="text-xs">
              Live ({doneCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Feature Items List */}
      {isLoadingRoadmap ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Loading features...
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="border-dashed p-10 text-center bg-card/40">
          <Sparkles className="w-10 h-10 mx-auto text-primary/60 mb-3" />
          <h3 className="font-semibold text-base text-foreground">
            No features in this status
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
            Add what you're building next so customers know what to expect and
            can vote on their favorite ideas.
          </p>
          <Button
            size="sm"
            className="text-xs gap-1.5"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Add Your First Feature
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item: RoadmapItem) => {
            const meta =
              STATUS_METADATA[item.status] || STATUS_METADATA.planned;
            return (
              <Card
                key={item.id}
                className="border bg-card hover:border-primary/40 transition-colors shadow-none"
              >
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {/* Left: Upvotes & Info */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex flex-col items-center justify-center min-w-[48px] w-12 py-1.5 px-1 rounded-lg border border-border bg-muted/30 text-muted-foreground shrink-0">
                      <ChevronUp className="w-4 h-4 text-primary" />
                      <span className="text-xs font-bold leading-none mt-0.5">
                        {item.vote_count}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider font-semibold opacity-70">
                        Votes
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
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
                          {new Date(item.created_at).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </span>
                        {item.comments && item.comments.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <MessageSquare className="w-3 h-3" />
                            {item.comments.length}
                          </span>
                        )}
                      </div>

                      <h4 className="font-semibold text-sm sm:text-base text-foreground">
                        {item.title}
                      </h4>

                      {item.body && (
                        <p className="text-xs text-muted-foreground mt-1 whitespace-pre-line leading-relaxed">
                          {item.body}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Select
                      value={item.status}
                      onValueChange={(val) =>
                        updateStatusMutation.mutate({
                          id: item.id,
                          status: val as "planned" | "in_progress" | "done",
                        })
                      }
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="h-7 text-xs px-2.5 w-32 bg-muted/40">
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

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        if (
                          confirm(
                            `Delete "${item.title}" from your roadmap? This action cannot be undone.`,
                          )
                        ) {
                          deleteMutation.mutate(item.id);
                        }
                      }}
                      title="Delete feature"
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Feature Dialog */}
      <AddFeatureDialog
        open={isAddOpen}
        onOpenChange={(open) => setIsAddOpen(open)}
        businessName={activeBusiness?.name || "Business"}
        isPending={addMutation.isPending}
        onSubmit={(values) => {
          addMutation.mutate(values);
        }}
      />
    </div>
  );
}
