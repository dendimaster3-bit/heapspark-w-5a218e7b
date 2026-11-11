import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Rocket, ArrowUp, Plus } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getPublicLaunches,
  upvoteLaunchFn,
  unupvoteLaunchFn,
  type PublicLaunch,
  type LaunchTab,
} from "@/lib/launch.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/launchpad/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["public-launches", "today"],
      queryFn: () => getPublicLaunches({ data: { tab: "today" } }),
      staleTime: 1000 * 60,
    });
  },
  head: () => ({
    meta: [
      { title: "Launchpad — Mauritius Product Launches | Heapspark" },
      {
        name: "description",
        content:
          "Discover and upvote the newest products and services launching in Mauritius. Today, this week, this month and all time.",
      },
      {
        property: "og:title",
        content: "Launchpad — Mauritius Product Launches | Heapspark",
      },
      {
        property: "og:description",
        content:
          "Discover and upvote the newest products and services launching in Mauritius.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LaunchpadPage,
});

const TABS: { value: LaunchTab; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "all", label: "All time" },
];

function LaunchpadPage() {
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<LaunchTab>("today");
  const [authOpen, setAuthOpen] = useState(false);
  const fetchLaunches = useServerFn(getPublicLaunches);
  const upvote = useServerFn(upvoteLaunchFn);
  const unupvote = useServerFn(unupvoteLaunchFn);

  const { data: launches, isLoading } = useQuery({
    queryKey: ["public-launches", tab],
    queryFn: () => fetchLaunches({ data: { tab } }),
    staleTime: 1000 * 60,
  });

  const upvoteMutation = useMutation({
    mutationFn: async (launch: PublicLaunch) => {
      if (!session) throw new Error("Please sign in to upvote.");
      if (launch.has_upvoted) {
        return unupvote({ data: { launch_id: launch.id } });
      }
      return upvote({ data: { launch_id: launch.id } });
    },
    onMutate: (launch) => {
      queryClient.setQueryData<PublicLaunch[]>(
        ["public-launches", tab],
        (old) =>
          (old ?? []).map((l) =>
            l.id === launch.id
              ? {
                  ...l,
                  has_upvoted: !l.has_upvoted,
                  upvote_count: l.has_upvoted
                    ? Math.max(l.upvote_count - 1, 0)
                    : l.upvote_count + 1,
                }
              : l,
          ),
      );
    },
    onSuccess: (_d, launch) => {
      queryClient.invalidateQueries({ queryKey: ["public-launches", tab] });
      void launch;
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
      queryClient.invalidateQueries({ queryKey: ["public-launches", tab] });
    },
  });

  const list = (launches ?? []) as PublicLaunch[];

  return (
    <div className="container py-10">
      <SEOHead
        title="Launchpad — Mauritius Product Launches | Heapspark"
        description="Discover and upvote the newest products and services launching in Mauritius."
        canonical="/launchpad"
      />
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Rocket className="w-7 h-7 text-primary" /> Launchpad
          </h1>
          <p className="text-muted-foreground mt-2">
            Discover and upvote the newest products launching in Mauritius.
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/launchpad">
            <Plus className="w-4 h-4 mr-2" /> Submit a launch
          </Link>
        </Button>
      </div>

      <div className="inline-flex items-center rounded-xl border bg-muted p-1 mb-6">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-1.5 text-sm rounded-lg font-semibold transition-colors ${
              tab === t.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Rocket className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No launches yet</h2>
            <p className="text-muted-foreground">
              Be the first to launch a product on the Heapspark Launchpad.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {list.map((launch) => (
            <Link
              key={launch.id}
              to={`/launchpad/${launch.slug}`}
              className="block"
            >
              <Card className="hover:border-primary/50 transition-colors">
                <CardContent className="p-5 flex items-center gap-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      upvoteMutation.mutate(launch);
                    }}
                    className={`flex flex-col items-center justify-center w-14 shrink-0 rounded-lg border-2 py-2 transition-colors ${
                      launch.has_upvoted
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50 text-muted-foreground hover:text-primary"
                    }`}
                    aria-label={launch.has_upvoted ? "Remove upvote" : "Upvote"}
                  >
                    <ArrowUp className="w-5 h-5" />
                    <span className="text-sm font-bold">
                      {launch.upvote_count}
                    </span>
                  </button>
                  {launch.logo ? (
                    <img
                      src={launch.logo}
                      alt={launch.name}
                      className="w-12 h-12 rounded-lg object-cover bg-muted shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                      {launch.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{launch.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {launch.tagline}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      by {launch.maker_name ?? "Anonymous"}
                      {launch.business_name ? ` · ${launch.business_name}` : ""}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}

export default LaunchpadPage;
