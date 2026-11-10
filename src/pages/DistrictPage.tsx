import { useParams, Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import {
  BusinessCard,
  EmptyDirectoryState,
  Breadcrumbs,
} from "@/components/directory/BusinessCard";
import { mapBusinessRow } from "@/data/directory";
import { Button } from "@/components/ui/button";
import { useActiveBusinesses } from "@/hooks/use-directory-data";
import { useDistricts, useLocalities } from "@/hooks/use-phase2b-data";

export default function DistrictPage() {
  const { districtSlug } = useParams();
  const { data: districts } = useDistricts();
  const { data: localities } = useLocalities();
  const { data: businessRows } = useActiveBusinesses();

  const district = (districts ?? []).find((d) => d.slug === districtSlug);
  const districtLocals = (localities ?? []).filter(
    (l) => l.district_slug === districtSlug,
  );

  if (!district) {
    return (
      <div className="container py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">District not found</h1>
        <Link to="/directory" className="text-primary underline">
          Back to Directory
        </Link>
      </div>
    );
  }

  const businesses = (businessRows ?? [])
    .filter((b) => b.district_slug === district.slug)
    .map(mapBusinessRow);

  return (
    <div className="container py-12">
      <SEOHead
        title={`Businesses in ${district.name}, Mauritius`}
        description={`Discover local businesses in ${district.name}, Mauritius. Browse services, restaurants, shops and professionals in ${district.name} district.`}
        canonical={`/businesses/${district.slug}`}
      />
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Locations", to: "/locations" },
          { label: district.name },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Businesses in {district.name}
        </h1>
        <p className="text-muted-foreground">
          Browse towns and localities in the {district.name} district.
        </p>
      </div>

      <div className="mb-10">
        <h2 className="text-lg font-semibold mb-3">Towns & Localities</h2>
        <div className="flex flex-wrap gap-2">
          {districtLocals.map((l) => (
            <Button
              key={`${l.district_slug}-${l.slug}`}
              variant="outline"
              size="sm"
              asChild
            >
              <Link to={`/businesses/${district.slug}/${l.slug}`}>
                {l.name}
              </Link>
            </Button>
          ))}
        </div>
      </div>

      {businesses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((b) => (
            <BusinessCard key={b.slug} business={b} />
          ))}
        </div>
      ) : (
        <EmptyDirectoryState context={`${district.name} yet`} />
      )}
    </div>
  );
}
