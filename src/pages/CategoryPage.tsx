import { useParams, Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import {
  BusinessCard,
  EmptyDirectoryState,
  Breadcrumbs,
} from "@/components/directory/BusinessCard";
import { DISTRICTS, mapBusinessRow } from "@/data/directory";
import { useActiveBusinesses, useCategories } from "@/hooks/use-directory-data";

export default function CategoryPage() {
  const { categorySlug } = useParams();
  const { data: categoriesData } = useCategories();
  const { data: businessRows } = useActiveBusinesses();
  const category = categorySlug
    ? (categoriesData ?? []).find((c) => c.slug === categorySlug)
    : undefined;

  if (!category) {
    return (
      <div className="container py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">Category not found</h1>
        <Link to="/directory" className="text-primary underline">
          Back to Directory
        </Link>
      </div>
    );
  }

  const businesses = (businessRows ?? [])
    .filter((b) => b.category_slug === category.slug)
    .map(mapBusinessRow);

  return (
    <div className="container py-12">
      <SEOHead
        title={`${category.name} in Mauritius`}
        description={`${category.intro ?? ""} Find ${category.name.toLowerCase()} across all districts of Mauritius on Heapspark.`}
        canonical={`/category/${category.slug}`}
      />
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Categories", to: "/categories" },
          { label: category.name },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{category.name}</h1>
        <p className="text-muted-foreground max-w-2xl">{category.intro}</p>
      </div>

      {businesses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((b) => (
            <BusinessCard key={b.slug} business={b} />
          ))}
        </div>
      ) : (
        <EmptyDirectoryState context={`${category.name} yet`} />
      )}

      <div className="mt-12">
        <h2 className="text-lg font-semibold mb-3">Browse by District</h2>
        <div className="flex flex-wrap gap-2">
          {DISTRICTS.map((d) => (
            <Button key={d.slug} variant="outline" size="sm" asChild>
              <Link to={`/businesses/${d.slug}`}>{d.name}</Link>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
