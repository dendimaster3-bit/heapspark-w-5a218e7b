import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Store,
  Star,
  Clock,
  ExternalLink,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  adminGetBusinesses,
  adminSetBusinessStatus,
  adminSetBusinessFeatured,
  adminSetBusinessStandCode,
  adminExtendMembership,
  adminDeleteBusiness,
} from "@/lib/admin.functions";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  rejected: "bg-red-500/10 text-red-600",
  paused: "bg-muted text-muted-foreground",
};

export function AdminBusinessesDashboard() {
  const fetchBusinesses = useServerFn(adminGetBusinesses);
  const statusFn = useServerFn(adminSetBusinessStatus);
  const featureFn = useServerFn(adminSetBusinessFeatured);
  const standCodeFn = useServerFn(adminSetBusinessStandCode);
  const extendFn = useServerFn(adminExtendMembership);
  const deleteFn = useServerFn(adminDeleteBusiness);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [standCodeDraft, setStandCodeDraft] = useState<Record<string, string>>(
    {},
  );

  const { data: businesses = [], isLoading } = useQuery({
    queryKey: ["admin-businesses"],
    queryFn: () => fetchBusinesses(),
    staleTime: 1000 * 30,
  });

  const filtered = useMemo(() => {
    let list = businesses;
    if (filter !== "all") {
      list = list.filter((b) => {
        if (filter === "pending") return b.status === "pending";
        if (filter === "active") return b.status === "active";
        if (filter === "featured") return b.is_featured;
        if (filter === "unclaimed") return !b.is_claimed;
        return true;
      });
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.slug.toLowerCase().includes(q) ||
          b.owner_email?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [businesses, search, filter]);

  const statusMutation = useMutation({
    mutationFn: (p: { business_id: string; status: string }) =>
      statusFn({ data: p }),
    onSuccess: (_, variables) => {
      toast.success(
        variables.status === "active"
          ? "Business approved and live in the directory!"
          : `Business status set to ${variables.status}.`,
      );
      queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["active-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["active-business-count"] });
      queryClient.invalidateQueries({ queryKey: ["featured-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-data"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const featureMutation = useMutation({
    mutationFn: (p: { business_id: string; is_featured: boolean }) =>
      featureFn({ data: p }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const standCodeMutation = useMutation({
    mutationFn: (p: { business_id: string; stand_code: string | null }) =>
      standCodeFn({ data: p }),
    onSuccess: () => {
      toast.success("Stand code updated.");
      queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const extendMutation = useMutation({
    mutationFn: (p: { business_id: string; days: number }) =>
      extendFn({ data: p }),
    onSuccess: () => {
      toast.success("Membership extended by 30 days.");
      queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (p: { business_id: string }) => deleteFn({ data: p }),
    onSuccess: () => {
      toast.success("Business removed successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["active-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["active-business-count"] });
      queryClient.invalidateQueries({ queryKey: ["featured-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["homepage-data"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Store className="w-5 h-5 text-primary" /> Businesses
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve pending listings, feature businesses, and manage claims.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, slug or owner…"
          className="flex-1"
        />
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="featured">Featured</SelectItem>
            <SelectItem value="unclaimed">Unclaimed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <DashboardEmptyState
          title="No businesses"
          description="Businesses created on Heapspark will appear here."
        />
      ) : (
        <div className="grid gap-3">
          {filtered.map((b) => (
            <Card key={b.id} className="rounded-lg border bg-card">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold truncate">{b.name}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status] ?? "bg-muted text-muted-foreground"}`}
                      >
                        {b.status}
                      </span>
                      {b.is_founding_member && (
                        <Badge variant="secondary" className="text-[10px]">
                          Founding
                        </Badge>
                      )}
                      {!b.is_claimed && (
                        <Badge variant="outline" className="text-[10px]">
                          Unclaimed
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {b.category_slug} · {b.district_slug} ·{" "}
                      {b.owner_email ?? "no owner"}
                    </p>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link to={`/business/${b.slug}?preview=1`} target="_blank">
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </Link>
                  </Button>
                </div>

                <div className="flex items-center gap-2 flex-wrap border-t pt-3">
                  {b.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        className="gap-1.5"
                        disabled={statusMutation.isPending}
                        onClick={() =>
                          statusMutation.mutate({
                            business_id: b.id,
                            status: "active",
                          })
                        }
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive"
                        disabled={statusMutation.isPending}
                        onClick={() =>
                          statusMutation.mutate({
                            business_id: b.id,
                            status: "rejected",
                          })
                        }
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  <Button
                    variant={b.is_featured ? "default" : "outline"}
                    size="sm"
                    className="gap-1.5"
                    disabled={featureMutation.isPending}
                    onClick={() =>
                      featureMutation.mutate({
                        business_id: b.id,
                        is_featured: !b.is_featured,
                      })
                    }
                  >
                    <Star className="w-3.5 h-3.5" />{" "}
                    {b.is_featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    disabled={extendMutation.isPending}
                    onClick={() =>
                      extendMutation.mutate({ business_id: b.id, days: 30 })
                    }
                  >
                    <Clock className="w-3.5 h-3.5" /> +30 days
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/20 ml-auto"
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete {b.name}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          remove the business listing, associated reviews,
                          feedback items, and roadmap features from Heapspark.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() =>
                            deleteMutation.mutate({ business_id: b.id })
                          }
                        >
                          Delete business
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                {/* Stand code editor */}
                <div className="flex items-center gap-2 flex-wrap border-t pt-3">
                  <span className="text-xs font-medium text-muted-foreground">
                    Stand code:
                  </span>
                  <Input
                    value={standCodeDraft[b.id] ?? b.stand_code ?? ""}
                    onChange={(e) =>
                      setStandCodeDraft((d) => ({
                        ...d,
                        [b.id]: e.target.value.toUpperCase().slice(0, 5),
                      }))
                    }
                    placeholder="5 chars"
                    maxLength={5}
                    className="h-8 w-28 font-mono tracking-widest text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={standCodeMutation.isPending}
                    onClick={() => {
                      const val = standCodeDraft[b.id] ?? b.stand_code ?? "";
                      standCodeMutation.mutate({
                        business_id: b.id,
                        stand_code: val.trim() ? val.trim() : null,
                      });
                    }}
                  >
                    Save code
                  </Button>
                  {b.stand_code && (
                    <span className="text-xs text-muted-foreground">
                      Current:{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {b.stand_code}
                      </span>
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
