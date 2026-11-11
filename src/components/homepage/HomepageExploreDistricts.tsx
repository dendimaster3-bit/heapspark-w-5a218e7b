/**
 * Explore all 9 districts (with locality counts) + Popular searches chips
 * linking to category-in-district pages generated from the data.
 */
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { DISTRICTS } from "@/data/directory";
import type { CategoryRow } from "@/lib/directory.functions";
import type { Business } from "@/data/directory";

export function HomepageExploreDistricts({
  categories,
  businesses,
}: {
  categories: CategoryRow[];
  businesses: Business[];
}) {
  // Popular searches: category-in-district pairs that have at least one business.
  const pairs: { c: CategoryRow; d: { slug: string; name: string } }[] = [];
  for (const c of categories.slice(0, 10)) {
    for (const d of DISTRICTS) {
      const has = businesses.some(
        (b) => b.category === c.slug && b.district === d.slug,
      );
      if (has) pairs.push({ c, d });
      if (pairs.length >= 12) break;
    }
    if (pairs.length >= 12) break;
  }

  return (
    <section className="py-16">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Explore all 9 districts
          </h2>
          <p className="text-muted-foreground">
            Browse businesses across every district of Mauritius.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {DISTRICTS.map((d) => (
            <Link key={d.slug} to={`/businesses/${d.slug}`}>
              <Card className="hover:border-primary/50 hover:shadow-md transition-all">
                <CardContent className="p-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.localities.length} localities
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {pairs.length > 0 && (
          <div className="mt-10 max-w-3xl mx-auto">
            <p className="text-xs text-muted-foreground font-medium mb-3 text-center">
              Popular searches
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {pairs.map(({ c, d }) => (
                <Link
                  key={`${c.slug}-${d.slug}`}
                  to={`/category/${c.slug}/${d.slug}`}
                  className="text-xs rounded-full border border-border bg-card px-3 py-1 hover:border-primary/50 hover:text-primary transition-colors"
                >
                  {c.name.split(" ")[0]} in {d.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
