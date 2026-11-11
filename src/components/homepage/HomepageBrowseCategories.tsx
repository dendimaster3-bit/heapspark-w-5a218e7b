/**
 * Browse by category section: top 8 categories with icons, plus a link to all.
 */
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Store } from "lucide-react";
import * as Icons from "lucide-react";
import type { CategoryRow } from "@/lib/directory.functions";
import type { Business } from "@/data/directory";

export function HomepageBrowseCategories({
  categories,
  businesses,
}: {
  categories: CategoryRow[];
  businesses: Business[];
}) {
  const popular = [...categories]
    .map((c) => ({
      ...c,
      _count: businesses.filter((b) => b.category === c.slug).length,
    }))
    .sort((a, b) => b._count - a._count)
    .slice(0, 8);

  return (
    <section className="py-16">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Browse by category
          </h2>
          <p className="text-muted-foreground">
            Find trusted businesses by category across Mauritius.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {popular.map((c) => {
            const Icon =
              (c.icon ? (Icons as any)[c.icon] : null) || Icons.Store;
            return (
              <Link key={c.slug} to={`/category/${c.slug}`}>
                <Card className="hover:border-primary/50 hover:shadow-md transition-all h-full text-center">
                  <CardContent className="p-5 flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-sm">{c.name}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        <div className="text-center mt-8">
          <Button variant="outline" asChild>
            <Link to="/categories">
              View all categories <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
