/**
 * "More than a directory" — three cards: Jobs (2 newest open), Businesses
 * for sale (2 newest live), Launching today (top 2 launches by upvotes).
 * Empty cards keep their title and show a call to action instead.
 */
import { Link } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Building2, Rocket } from "lucide-react";

export interface HomepageJob {
  id: string;
  slug: string;
  title: string;
  business_name: string | null;
  district_name: string | null;
}

export interface HomepageSale {
  id: string;
  slug: string;
  title: string;
  asking_price_rs: number | null;
  district_name: string | null;
}

export interface HomepageLaunch {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  upvote_count: number;
}

export function MoreThanDirectory({
  jobs,
  sales,
  launches,
}: {
  jobs: HomepageJob[];
  sales: HomepageSale[];
  launches: HomepageLaunch[];
}) {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container px-4 md:px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-10">
          More than a directory
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {/* Jobs */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-primary" />
                <h3 className="font-bold">Jobs</h3>
              </div>
              {jobs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Post the first job, free with membership.
                </p>
              ) : (
                <ul className="space-y-3">
                  {jobs.map((j) => (
                    <li key={j.id}>
                      <Link
                        to="/jobs/$jobSlug"
                        params={{ jobSlug: j.slug }}
                        className="block text-sm font-medium hover:text-primary"
                      >
                        {j.title}
                        <span className="block text-xs text-muted-foreground font-normal">
                          {j.business_name}
                          {j.district_name ? ` · ${j.district_name}` : ""}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/jobs"
                className="text-xs text-primary hover:underline mt-4 inline-block"
              >
                Browse jobs →
              </Link>
            </CardContent>
          </Card>

          {/* Businesses for sale */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-5 h-5 text-primary" />
                <h3 className="font-bold">Businesses for sale</h3>
              </div>
              {sales.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  List the first business for sale.
                </p>
              ) : (
                <ul className="space-y-3">
                  {sales.map((s) => (
                    <li key={s.id}>
                      <Link
                        to="/business-for-sale/$saleSlug"
                        params={{ saleSlug: s.slug }}
                        className="block text-sm font-medium hover:text-primary"
                      >
                        {s.title}
                        <span className="block text-xs text-muted-foreground font-normal">
                          {s.asking_price_rs
                            ? `Rs ${s.asking_price_rs.toLocaleString("en-MU")}`
                            : "Price on request"}
                          {s.district_name ? ` · ${s.district_name}` : ""}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/business-for-sale"
                className="text-xs text-primary hover:underline mt-4 inline-block"
              >
                Browse listings →
              </Link>
            </CardContent>
          </Card>

          {/* Launching today */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Rocket className="w-5 h-5 text-primary" />
                <h3 className="font-bold">Launching today</h3>
              </div>
              {launches.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No launches today. Launch yours on the Launchpad.
                </p>
              ) : (
                <ul className="space-y-3">
                  {launches.map((l) => (
                    <li
                      key={l.id}
                      className="flex items-start justify-between gap-2"
                    >
                      <Link
                        to="/launchpad/$launchSlug"
                        params={{ launchSlug: l.slug }}
                        className="text-sm font-medium hover:text-primary"
                      >
                        {l.name}
                        {l.tagline && (
                          <span className="block text-xs text-muted-foreground font-normal line-clamp-1">
                            {l.tagline}
                          </span>
                        )}
                      </Link>
                      <Badge variant="secondary" className="shrink-0">
                        ▲ {l.upvote_count}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/launchpad"
                className="text-xs text-primary hover:underline mt-4 inline-block"
              >
                Visit Launchpad →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
