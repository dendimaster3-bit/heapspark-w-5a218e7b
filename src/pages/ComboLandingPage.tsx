import { useParams, Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import {
  BusinessCard,
  EmptyDirectoryState,
  Breadcrumbs,
} from "@/components/directory/BusinessCard";
import { Button } from "@/components/ui/button";
import {
  getCategory,
  getDistrict,
  localityName,
  findDistrictByLocality,
  getBusinessesByCategoryAndLocality,
  getBusinessesByCategoryAndDistrict,
  DISTRICTS,
} from "@/data/directory";

/**
 * Combo landing page for richer local SEO.
 * Supports two URL shapes:
 *   /:categorySlug/:localitySlug          (e.g. /restaurants/curepipe)
 *   /category/:categorySlug/:districtSlug (e.g. /category/restaurants/plaines-wilhems)
 * The route is registered in App.tsx and this component inspects params.
 */
export default function ComboLandingPage() {
  const params = useParams();
  const categorySlug = params.categorySlug;
  const localitySlug = params.localitySlug;
  const districtSlug = params.districtSlug;

  const category = categorySlug ? getCategory(categorySlug) : undefined;

  // Determine district: explicit districtSlug takes priority, otherwise
  // resolve the locality to its owning district.
  const resolvedDistrictSlug =
    districtSlug ||
    (localitySlug ? findDistrictByLocality(localitySlug) : undefined);
  const district = resolvedDistrictSlug
    ? getDistrict(resolvedDistrictSlug)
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

  // Build the business list for this combo.
  let businesses: ReturnType<typeof getBusinessesByCategoryAndLocality> = [];
  let titleLocality = "";
  let descLocality = "";
  let canonicalPath = "";

  if (localitySlug) {
    businesses = getBusinessesByCategoryAndLocality(
      category.slug,
      localitySlug,
      resolvedDistrictSlug,
    );
    const locName = district
      ? localityName(district.slug, localitySlug)
      : localityName(resolvedDistrictSlug || "", localitySlug);
    titleLocality = `${locName}${district ? `, ${district.name}` : ""}`;
    descLocality = `${locName}${district ? `, ${district.name}` : ""}`;
    canonicalPath = `/${category.slug}/${localitySlug}`;
  } else if (district) {
    businesses = getBusinessesByCategoryAndDistrict(
      category.slug,
      district.slug,
    );
    titleLocality = district.name;
    descLocality = district.name;
    canonicalPath = `/category/${category.slug}/${district.slug}`;
  }

  const seoTitle = `${category.name} in ${titleLocality} | Heapspark Mauritius`;
  const seoDesc = `Find ${category.name.toLowerCase()} in ${descLocality}, Mauritius. ${category.intro}`;

  // Related localities within the same district (if we have one).
  const relatedLocalities = district
    ? district.localities.filter((l) => l !== localitySlug).slice(0, 12)
    : [];

  // Related categories (excluding current).
  const relatedCategories = DISTRICTS.slice(0, 6);

  return (
    <div className="container py-12">
      <SEOHead
        title={seoTitle}
        description={seoDesc}
        canonical={canonicalPath}
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: seoTitle,
          description: seoDesc,
          url: `https://heapspark.com${canonicalPath}`,
          isPartOf: {
            "@type": "WebSite",
            name: "Heapspark",
            url: "https://heapspark.com",
          },
        }}
      />
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Categories", to: "/categories" },
          {
            label: category.name,
            to: `/category/${category.slug}`,
          },
          ...(district
            ? [
                {
                  label: district.name,
                  to: `/businesses/${district.slug}`,
                },
              ]
            : []),
          ...(localitySlug ? [{ label: titleLocality }] : []),
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          {category.name} in {titleLocality}
        </h1>
        <p className="text-muted-foreground max-w-2xl">{category.intro}</p>
      </div>

      {businesses.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground mb-6">
            {businesses.length} business{businesses.length !== 1 ? "es" : ""}{" "}
            found
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((b) => (
              <BusinessCard key={b.slug} business={b} />
            ))}
          </div>
        </>
      ) : (
        <EmptyDirectoryState
          context={`${category.name} in ${titleLocality} yet`}
        />
      )}

      {/* Related localities */}
      {relatedLocalities.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-3">
            More locations in {district?.name}
          </h2>
          <div className="flex flex-wrap gap-2">
            {relatedLocalities.map((l) => (
              <Button key={l} variant="outline" size="sm" asChild>
                <Link to={`/${category.slug}/${l}`}>
                  {localityName(district!.slug, l)}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Related categories / districts */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-3">Browse by district</h2>
        <div className="flex flex-wrap gap-2">
          {relatedCategories.map((d) => (
            <Button key={d.slug} variant="outline" size="sm" asChild>
              <Link to={`/category/${category.slug}/${d.slug}`}>{d.name}</Link>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
