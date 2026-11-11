/**
 * Customer mode > My launches & upvotes — the user's own launches (stats)
 * and the launches they've upvoted.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Rocket, ArrowUp, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getOwnerLaunches,
  getMyUpvotedLaunches,
  type OwnerLaunch,
  type PublicLaunch,
} from "@/lib/launch.functions";
import {
  LAUNCH_STATUS_LABELS,
  LAUNCH_STATUS_COLORS,
} from "@/lib/launch.shared";

export function MyLaunchesDashboard() {
  const fetchLaunches = useServerFn(getOwnerLaunches);
  const fetchUpvoted = useServerFn(getMyUpvotedLaunches);

  const { data: launches } = useQuery({
    queryKey: ["owner-launches"],
    queryFn: () => fetchLaunches(),
    staleTime: 1000 * 30,
  });

  const { data: upvoted } = useQuery({
    queryKey: ["my-upvoted-launches"],
    queryFn: () => fetchUpvoted(),
    staleTime: 1000 * 30,
  });

  const myList = (launches ?? []) as OwnerLaunch[];
  const upvotedList = (upvoted ?? []) as PublicLaunch[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Rocket className="w-6 h-6 text-primary" /> My launches
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Products you've launched and their stats.
        </p>
      </div>

      {myList.length === 0 ? (
        <DashboardEmptyState
          title="No launches yet"
          description="Submit your first product launch from Business mode > Launchpad."
          ctaLabel="Go to Launchpad"
          ctaTo="/dashboard/launchpad"
        />
      ) : (
        <div className="grid gap-4">
          {myList.map((launch) => (
            <Card key={launch.id}>
              <CardContent className="p-5 flex items-center gap-4">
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
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold truncate">{launch.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        LAUNCH_STATUS_COLORS[launch.status] ??
                        "bg-muted text-muted-foreground"
                      }`}
                    >
                      {LAUNCH_STATUS_LABELS[launch.status] ?? launch.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {launch.tagline}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <ArrowUp className="w-3 h-3" /> {launch.upvote_count}{" "}
                    upvotes
                  </p>
                </div>
                {["live", "scheduled", "archived"].includes(launch.status) && (
                  <Button asChild variant="ghost" size="sm">
                    <Link to={`/launchpad/${launch.slug}`} target="_blank">
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
          <ArrowUp className="w-5 h-5 text-primary" /> Launches you upvoted
        </h2>
        {upvotedList.length === 0 ? (
          <DashboardEmptyState
            title="No upvotes yet"
            description="Launches you upvote on the Launchpad will appear here."
            ctaLabel="Browse Launchpad"
            ctaTo="/launchpad"
          />
        ) : (
          <div className="grid gap-3">
            {upvotedList.map((launch) => (
              <Link
                key={launch.id}
                to={`/launchpad/${launch.slug}`}
                className="block"
              >
                <Card className="hover:border-primary/50 transition-colors">
                  <CardContent className="p-4 flex items-center gap-3">
                    {launch.logo ? (
                      <img
                        src={launch.logo}
                        alt={launch.name}
                        className="w-10 h-10 rounded-lg object-cover bg-muted shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                        {launch.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">
                        {launch.name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {launch.tagline}
                      </p>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-semibold text-primary shrink-0">
                      <ArrowUp className="w-3.5 h-3.5" /> {launch.upvote_count}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
