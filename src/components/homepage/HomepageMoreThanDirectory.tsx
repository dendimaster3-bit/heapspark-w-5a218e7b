/**
 * "More than a directory" section: three cards (Jobs, Businesses for sale,
 * Launching today) showing the newest items from each, with working upvote
 * buttons on launches. A card with nothing to show keeps its title and shows a
 * call to action instead.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, Store, Rocket, ArrowUp } from "lucide-react";
import type { HomepageData } from "@/lib/homepage.functions";
import { upvoteLaunchFn, unupvoteLaunchFn } from "@/lib/launch.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { useState } from "react";
import { toast } from "sonner";

export function HomepageMoreThanDirectory({
  homepage,
}: {
  homepage: HomepageData | undefined;
}) {
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const upvote = useServerFn(upvoteLaunchFn);
  const unupvote = useServerFn(unupvoteLaunchFn);

  const upvoteMutation = useMutation({
    mutationFn: async (launchId: string) => {
      if (!session) throw new Error("Please sign in to upvote.");
      return upvote({ data: { launch_id: launchId } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["homepage-data"] });
      toast.success("Upvoted!");
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
    },
  });

  const jobs = homepage?.jobs ?? [];
  const sales = homepage?.sales ?? [];
  const launches = homepage?.launches ?? [];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            More than a directory
          </h2>
          <p className="text-muted-foreground">
            Jobs, businesses for sale and launches — all on Heapspark.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Jobs */}
          <Card className="flex flex-col">
            <CardContent className="p-6 flex flex-col flex-1 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Jobs</h3>
              </div>
              {jobs.length > 0 ? (
                <div className="space-y-2 flex-1">
                  {jobs.map((j) => (
                    <Link
                      key={j.id}
                      to={`/jobs/${j.slug}`}
                      className="block text-sm hover:text-primary transition-colors"
                    >
                      <p className="font-medium truncate">{j.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {j.business_name} ·{" "}
                        {j.district_slug.replace(/-/g, " ")}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground flex-1">
                  Local businesses are hiring.
                </p>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link to="/jobs">
                  {jobs.length > 0
                    ? "Browse jobs"
                    : "Post the first job, free with membership"}
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Businesses for sale */}
          <Card className="flex flex-col">
            <CardContent className="p-6 flex flex-col flex-1 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Businesses for sale</h3>
              </div>
              {sales.length > 0 ? (
                <div className="space-y-2 flex-1">
                  {sales.map((s) => (
                    <Link
                      key={s.id}
                      to={`/business-for-sale/${s.slug}`}
                      className="block text-sm hover:text-primary transition-colors"
                    >
                      <p className="font-medium truncate">{s.display_title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        Rs {s.asking_price_rs.toLocaleString()} · {s.industry}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground flex-1">
                  Buy or sell a local business.
                </p>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link to="/business-for-sale">
                  {sales.length > 0
                    ? "Browse listings"
                    : "List a business for sale"}
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Launching today */}
          <Card className="flex flex-col">
            <CardContent className="p-6 flex flex-col flex-1 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Rocket className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Launching today</h3>
              </div>
              {launches.length > 0 ? (
                <div className="space-y-2 flex-1">
                  {launches.map((l) => (
                    <div key={l.id} className="flex items-center gap-2">
                      <button
                        onClick={() => upvoteMutation.mutate(l.id)}
                        className="flex flex-col items-center justify-center w-9 shrink-0 rounded-md border border-border hover:border-primary/50 text-muted-foreground hover:text-primary transition-colors py-1"
                        aria-label="Upvote"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold">
                          {l.upvote_count}
                        </span>
                      </button>
                      <Link
                        to={`/launchpad/${l.slug}`}
                        className="block text-sm hover:text-primary transition-colors min-w-0"
                      >
                        <p className="font-medium truncate">{l.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {l.tagline}
                        </p>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground flex-1">
                  Discover new Mauritian products.
                </p>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link to="/launchpad">
                  {launches.length > 0
                    ? "Explore Launchpad"
                    : "Submit the first launch"}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </section>
  );
}
