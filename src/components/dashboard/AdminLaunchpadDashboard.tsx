/**
 * Admin mode > Launchpad — moderate all launches, set status
 * (pending_review → scheduled → live → archived).
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Rocket, ExternalLink } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getAllLaunchesForAdmin,
  setLaunchStatusFn,
} from "@/lib/launch.functions";
import { LAUNCH_STATUS_LABELS } from "@/lib/launch.shared";
import { toast } from "sonner";

type AdminLaunch = {
  id: string;
  name: string;
  tagline: string;
  slug: string;
  status: string;
  launch_date: string;
  upvote_count: number;
  maker_name: string | null;
  business_name: string | null;
};

export function AdminLaunchpadDashboard() {
  const queryClient = useQueryClient();
  const fetchAll = useServerFn(getAllLaunchesForAdmin);
  const setStatus = useServerFn(setLaunchStatusFn);

  const { data: launches, isLoading } = useQuery({
    queryKey: ["admin-launches"],
    queryFn: () => fetchAll(),
    staleTime: 1000 * 30,
  });

  const statusMutation = useMutation({
    mutationFn: (p: { launch_id: string; status: string }) =>
      setStatus({
        data: { launch_id: p.launch_id, status: p.status as never },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-launches"] });
      toast.success("Launch status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = (launches ?? []) as AdminLaunch[];

  return (
    <div className="space-y-6">
      <SEOHead
        title="Launchpad (Admin) | Heapspark Dashboard"
        description="Moderate all launches across Heapspark."
        noIndex
      />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Rocket className="w-6 h-6 text-primary" /> Launchpad
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Moderate all launches across Heapspark.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <DashboardEmptyState
          title="No launches"
          description="Launches submitted to the Launchpad will appear here for moderation."
        />
      ) : (
        <div className="grid gap-4">
          {list.map((launch) => (
            <Card key={launch.id}>
              <CardContent className="p-5 flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <h3 className="font-semibold truncate">{launch.name}</h3>
                  <p className="text-sm text-muted-foreground truncate">
                    {launch.tagline}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    by {launch.maker_name ?? "Anonymous"}
                    {launch.business_name ? ` · ${launch.business_name}` : ""}
                    {" · "}
                    {new Date(launch.launch_date).toLocaleDateString("en-MU", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                    {" · "}
                    {launch.upvote_count} upvotes
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {["live", "scheduled", "archived"].includes(
                    launch.status,
                  ) && (
                    <Button asChild variant="ghost" size="sm">
                      <Link to={`/launchpad/${launch.slug}`} target="_blank">
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </Link>
                    </Button>
                  )}
                  <Select
                    value={launch.status}
                    onValueChange={(v) =>
                      statusMutation.mutate({
                        launch_id: launch.id,
                        status: v,
                      })
                    }
                  >
                    <SelectTrigger className="w-40 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(LAUNCH_STATUS_LABELS).map((s) => (
                        <SelectItem key={s} value={s}>
                          {LAUNCH_STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
