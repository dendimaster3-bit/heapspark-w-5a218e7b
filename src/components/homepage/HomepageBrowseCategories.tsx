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
    <section className="py-10 md:py-16">
      <div className="container px-4 md:px-6">
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div>
            <h2 className="text-xl md:text-3xl font-extrabold tracking-tight">
              Categories
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground hidden md:block">
              From dholl puri stalls to plumbers, across the whole island.
            </p>
          </div>
          <Link
            to="/categories"
            className="text-xs md:text-sm text-primary hover:underline font-semibold flex items-center gap-1"
          >
            All 17 <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 columns on mobile, 8 on desktop */}
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
          {popular.map((c) => {
            const Icon =
              (c.icon ? (Icons as any)[c.icon] : null) || Icons.Store;
            return (
              <Link key={c.slug} to={`/category/${c.slug}`} className="group">
                <Card className="hover:border-primary/50 hover:shadow-md transition-all h-full text-center bg-card border-border">
                  <CardContent className="p-3 sm:p-4 flex flex-col items-center gap-1.5 sm:gap-2">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <p className="font-semibold text-xs sm:text-sm line-clamp-1">
                      {c.name.split(" ")[0]}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
