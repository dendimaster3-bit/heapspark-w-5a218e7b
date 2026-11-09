import { Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/directory/BusinessCard";
import * as Icons from "lucide-react";
import { useCategories } from "@/hooks/use-directory-data";

export default function CategoriesIndex() {
  const { data: categoriesData } = useCategories();
  const CATEGORIES = categoriesData ?? [];

  return (
    <div className="container py-12">
      <SEOHead
        title="Business Categories in Mauritius"
        description="Browse Heapspark business categories — restaurants, beauty, automotive, health, professional services and more across Mauritius."
        canonical="/categories"
      />
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Categories" }]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Browse Categories
        </h1>
        <p className="text-muted-foreground">
          Find businesses by category across all districts of Mauritius.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((c) => {
          const Icon = (c.icon ? (Icons as any)[c.icon] : null) || Icons.Store;
          return (
            <Link key={c.slug} to={`/category/${c.slug}`}>
              <Card className="hover:border-primary/50 hover:shadow-md transition-all h-full">
                <CardContent className="p-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{c.name}</h2>
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                      {c.intro}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
