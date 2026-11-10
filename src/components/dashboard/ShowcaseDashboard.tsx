import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2, Eye, MousePointerClick, Lock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { ShowcasePreview } from "@/components/dashboard/ShowcasePreview";
import { EmbedBlock } from "@/components/dashboard/EmbedBlock";
import { getMyBusinesses } from "@/lib/directory.functions";
import {
  getOwnerShowcases,
  getShowcaseLimits,
  createShowcaseFn,
  updateShowcaseFn,
  deleteShowcaseFn,
  getShowcaseItems,
  removeShowcaseItemFn,
  reorderShowcaseItemsFn,
  getShowcaseStats,
} from "@/lib/showcase.functions";
import { toast } from "sonner";

const LAYOUTS = [
  { key: "badge", label: "Badge" },
  { key: "carousel", label: "Carousel" },
  { key: "grid", label: "Grid" },
  { key: "list", label: "List" },
];

export function ShowcaseDashboard() {
  const queryClient = useQueryClient();
  const fetchMine = useServerFn(getMyBusinesses);
  const fetchShowcases = useServerFn(getOwnerShowcases);
  const fetchLimits = useServerFn(getShowcaseLimits);
  const createFn = useServerFn(createShowcaseFn);
  const updateFn = useServerFn(updateShowcaseFn);
  const deleteFn = useServerFn(deleteShowcaseFn);
  const fetchItems = useServerFn(getShowcaseItems);
  const removeItemFn = useServerFn(removeShowcaseItemFn);
  const reorderFn = useServerFn(reorderShowcaseItemsFn);
  const fetchStats = useServerFn(getShowcaseStats);

  const { data: businesses = [] } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchMine(),
  });

  const [selectedBizId, setSelectedBizId] = useState("");
  const businessId =
    selectedBizId || (businesses[0] as { id: string } | undefined)?.id || "";
  const [selectedShowcaseId, setSelectedShowcaseId] = useState<string | null>(
    null,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLayout, setNewLayout] = useState("badge");

  const { data: showcases = [] } = useQuery({
    queryKey: ["owner-showcases"],
    queryFn: () => fetchShowcases(),
    staleTime: 1000 * 30,
  });
  const { data: limits } = useQuery({
    queryKey: ["showcase-limits", businessId],
    queryFn: () => fetchLimits({ data: { business_id: businessId } }),
    enabled: !!businessId,
    staleTime: 1000 * 30,
  });

  const businessShowcases = showcases.filter(
    (s) => s.business_id === businessId,
  );
  const activeShowcase =
    businessShowcases.find((s) => s.id === selectedShowcaseId) ??
    businessShowcases[0] ??
    null;

  const { data: items = [] } = useQuery({
    queryKey: ["showcase-items", activeShowcase?.id],
    queryFn: () => fetchItems({ data: { showcase_id: activeShowcase!.id } }),
    enabled: !!activeShowcase,
    staleTime: 1000 * 15,
  });
  const { data: stats } = useQuery({
    queryKey: ["showcase-stats", activeShowcase?.id],
    queryFn: () => fetchStats({ data: { showcase_id: activeShowcase!.id } }),
    enabled: !!activeShowcase,
    staleTime: 1000 * 30,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createFn({
        data: {
          business_id: businessId,
          name: newName,
          layout: newLayout as never,
        },
      }),
    onSuccess: () => {
      toast.success("Showcase created.");
      setCreateOpen(false);
      setNewName("");
      queryClient.invalidateQueries({ queryKey: ["owner-showcases"] });
      queryClient.invalidateQueries({
        queryKey: ["showcase-limits", businessId],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: (patch: Record<string, unknown>) =>
      updateFn({
        data: { showcase_id: activeShowcase!.id, ...patch } as never,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["owner-showcases"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteFn({ data: { showcase_id: activeShowcase!.id } }),
    onSuccess: () => {
      toast.success("Showcase deleted.");
      setSelectedShowcaseId(null);
      queryClient.invalidateQueries({ queryKey: ["owner-showcases"] });
      queryClient.invalidateQueries({
        queryKey: ["showcase-limits", businessId],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeItemMutation = useMutation({
    mutationFn: (reviewId: string) =>
      removeItemFn({
        data: { showcase_id: activeShowcase!.id, review_id: reviewId },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["showcase-items", activeShowcase!.id],
      }),
    onError: (e: Error) => toast.error(e.message),
  });

  const moveItemMutation = useMutation({
    mutationFn: (reviewIds: string[]) =>
      reorderFn({
        data: { showcase_id: activeShowcase!.id, review_ids: reviewIds },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["showcase-items", activeShowcase!.id],
      }),
  });

  function moveItem(index: number, dir: -1 | 1) {
    const newOrder = items.map((i) => i.review_id);
    const target = index + dir;
    if (target < 0 || target >= newOrder.length) return;
    [newOrder[index], newOrder[target]] = [newOrder[target], newOrder[index]];
    moveItemMutation.mutate(newOrder);
  }

  if (businesses.length === 0) {
    return (
      <DashboardEmptyState
        title="No business profile found"
        description="Create a business listing first to set up a review showcase."
        ctaLabel="List Your Business"
        ctaTo="/for-businesses"
      />
    );
  }

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://heapspark.com";
  const embedDiv = activeShowcase
    ? `<div data-heapspark-showcase="${activeShowcase.id}"></div>`
    : "";
  const embedScript = `<script src="${origin}/showcase.js" async></script>`;
  const iframeCode = activeShowcase
    ? `<iframe src="${origin}/api/showcase/${activeShowcase.id}?embed=1" width="100%" height="400" frameborder="0" style="border:0"></iframe>`
    : "";
  const directLink = activeShowcase
    ? `${origin}/api/showcase/${activeShowcase.id}`
    : "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Review showcase</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Display your best reviews on your own website, like a Trustpilot
          TrustBox. Reviews link back to your Heapspark profile.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <Select
          value={businessId}
          onValueChange={(v) => {
            setSelectedBizId(v);
            setSelectedShowcaseId(null);
          }}
        >
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Select business" />
          </SelectTrigger>
          <SelectContent>
            {businesses.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          onClick={() => setCreateOpen(true)}
          disabled={
            !businessId ||
            (limits?.currentCount ?? 0) >= (limits?.countLimit ?? 0)
          }
          className="gap-1.5"
        >
          <Plus className="w-4 h-4" /> New showcase
        </Button>
      </div>

      {limits && (
        <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            Plan:{" "}
            <span className="font-semibold capitalize text-foreground">
              {limits.plan}
            </span>
          </span>
          <span>
            Showcases:{" "}
            <span className="font-semibold text-foreground">
              {limits.currentCount}/
              {limits.countLimit === 999999 ? "∞" : limits.countLimit}
            </span>
          </span>
          <span>
            Layouts:{" "}
            <span className="font-semibold text-foreground">
              {limits.allowedLayouts.join(", ") || "none"}
            </span>
          </span>
          <span>
            Picks:{" "}
            <span className="font-semibold text-foreground">
              {limits.picksLimit === 999999 ? "unlimited" : limits.picksLimit}
            </span>
          </span>
        </div>
      )}

      {businessShowcases.length === 0 ? (
        <DashboardEmptyState
          title="No showcases yet"
          description="Create your first review showcase to embed your best reviews on your website."
        />
      ) : (
        <div className="grid lg:grid-cols-[260px_1fr] gap-6">
          <div className="space-y-2">
            {businessShowcases.map((sc) => (
              <button
                key={sc.id}
                onClick={() => setSelectedShowcaseId(sc.id)}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${
                  activeShowcase?.id === sc.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <p className="font-semibold text-sm truncate">{sc.name}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {sc.layout} · {sc.selection_mode}
                </p>
              </button>
            ))}
          </div>

          {activeShowcase && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Settings</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive gap-1"
                      onClick={() => deleteMutation.mutate()}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Name</Label>
                    <Input
                      defaultValue={activeShowcase.name}
                      onBlur={(e) =>
                        updateMutation.mutate({ name: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Layout</Label>
                      <Select
                        value={activeShowcase.layout}
                        onValueChange={(v) =>
                          updateMutation.mutate({ layout: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LAYOUTS.map((l) => {
                            const allowed = limits?.allowedLayouts.includes(
                              l.key,
                            );
                            return (
                              <SelectItem
                                key={l.key}
                                value={l.key}
                                disabled={!allowed}
                              >
                                {l.label}
                                {!allowed && (
                                  <Lock className="w-3 h-3 inline ml-1" />
                                )}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Theme</Label>
                      <Select
                        value={activeShowcase.theme}
                        onValueChange={(v) =>
                          updateMutation.mutate({ theme: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="light">Light</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">
                      Accent colour (default #fc6602)
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        defaultValue={activeShowcase.accent ?? ""}
                        placeholder="#fc6602"
                        onBlur={(e) =>
                          updateMutation.mutate({
                            accent: e.target.value || null,
                          })
                        }
                      />
                      <input
                        type="color"
                        defaultValue={activeShowcase.accent ?? "#fc6602"}
                        onChange={(e) =>
                          updateMutation.mutate({ accent: e.target.value })
                        }
                        className="w-10 h-10 rounded border border-input cursor-pointer bg-transparent"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Selection mode</Label>
                    <Select
                      value={activeShowcase.selection_mode}
                      onValueChange={(v) =>
                        updateMutation.mutate({ selection_mode: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hand">Hand-pick reviews</SelectItem>
                        <SelectItem value="auto">
                          Auto (latest N with min stars)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {activeShowcase.selection_mode === "auto" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs">Min stars</Label>
                        <Select
                          value={String(activeShowcase.auto_min_stars)}
                          onValueChange={(v) =>
                            updateMutation.mutate({ auto_min_stars: Number(v) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[5, 4, 3, 2, 1].map((s) => (
                              <SelectItem key={s} value={String(s)}>
                                {s}+ stars
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Count</Label>
                        <Input
                          type="number"
                          min={1}
                          max={50}
                          defaultValue={activeShowcase.auto_count}
                          onBlur={(e) =>
                            updateMutation.mutate({
                              auto_count: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Show owner replies</Label>
                    <Switch
                      checked={activeShowcase.show_replies}
                      onCheckedChange={(v) =>
                        updateMutation.mutate({ show_replies: v })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">
                      Allowed domains (one per line)
                    </Label>
                    <textarea
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      rows={3}
                      placeholder="mybusiness.com"
                      defaultValue={activeShowcase.allowed_domains.join("\n")}
                      onBlur={(e) =>
                        updateMutation.mutate({
                          allowed_domains: e.target.value
                            .split("\n")
                            .map((d) => d.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {activeShowcase.selection_mode === "hand" && (
                <Card>
                  <CardContent className="p-5 space-y-3">
                    <h2 className="font-semibold">Selected reviews</h2>
                    <p className="text-xs text-muted-foreground">
                      Use the arrows to reorder. Add reviews from Business &gt;
                      Reviews using "Add to showcase".
                    </p>
                    {items.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-lg">
                        No reviews selected yet. Go to Reviews and click "Add to
                        showcase".
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {items.map((item, idx) => (
                          <div
                            key={item.id}
                            className="flex items-start gap-3 rounded-lg border p-3"
                          >
                            <div className="flex flex-col gap-0.5">
                              <button
                                onClick={() => moveItem(idx, -1)}
                                disabled={idx === 0}
                                className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-xs"
                              >
                                ▲
                              </button>
                              <button
                                onClick={() => moveItem(idx, 1)}
                                disabled={idx === items.length - 1}
                                className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-xs"
                              >
                                ▼
                              </button>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium">
                                  {item.review.author_name}
                                </span>
                                <span className="flex items-center gap-0.5 text-xs text-primary">
                                  {item.review.rating}
                                  <Star className="w-3 h-3 fill-primary" />
                                </span>
                              </div>
                              {item.review.title && (
                                <p className="text-sm font-medium truncate">
                                  {item.review.title}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {item.review.body}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive shrink-0"
                              onClick={() =>
                                removeItemMutation.mutate(item.review_id)
                              }
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold">Live preview</h2>
                  <div className="rounded-xl border-2 border-muted overflow-hidden">
                    <div className="bg-muted px-3 py-2 flex items-center gap-2 border-b">
                      <div className="flex gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                      </div>
                      <span className="text-xs text-muted-foreground ml-2 truncate">
                        yourwebsite.com
                      </span>
                    </div>
                    <div className="p-4 bg-background">
                      <ShowcasePreview showcase={activeShowcase} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-4">
                  <h2 className="font-semibold">Embed codes</h2>
                  <EmbedBlock
                    label="(a) Script embed"
                    code={`${embedDiv}\n${embedScript}`}
                  />
                  <EmbedBlock
                    label="(b) Iframe (for site builders that block scripts)"
                    code={iframeCode}
                  />
                  <EmbedBlock label="(c) Direct link" code={directLink} link />
                </CardContent>
              </Card>

              {limits &&
                (limits.plan === "pro" || limits.plan === "premium") && (
                  <Card>
                    <CardContent className="p-5">
                      <h2 className="font-semibold mb-3">Performance</h2>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg border p-4">
                          <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                            <Eye className="w-4 h-4" /> Views
                          </div>
                          <p className="text-2xl font-bold">
                            {stats?.views ?? 0}
                          </p>
                        </div>
                        <div className="rounded-lg border p-4">
                          <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                            <MousePointerClick className="w-4 h-4" /> Clicks
                          </div>
                          <p className="text-2xl font-bold">
                            {stats?.clicks ?? 0}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
            </div>
          )}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create showcase</DialogTitle>
            <DialogDescription>
              Name your showcase and pick a layout. You can change everything
              later.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Showcase name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Homepage reviews"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Layout</Label>
              <Select value={newLayout} onValueChange={setNewLayout}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LAYOUTS.map((l) => {
                    const allowed = limits?.allowedLayouts.includes(l.key);
                    return (
                      <SelectItem key={l.key} value={l.key} disabled={!allowed}>
                        {l.label}
                        {!allowed && <Lock className="w-3 h-3 inline ml-1" />}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full"
              disabled={!newName.trim() || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending ? "Creating…" : "Create showcase"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
