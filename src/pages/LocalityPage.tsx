import { useParams, Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import {
  BusinessCard,
  EmptyDirectoryState,
  Breadcrumbs,
} from "@/components/directory/BusinessCard";
import { mapBusinessRow } from "@/data/directory";
import { useActiveBusinesses } from "@/hooks/use-directory-data";
import { useDistricts, useLocalities } from "@/hooks/use-phase2b-data";

export default function LocalityPage() {
  const { districtSlug, localitySlug } = useParams();
  const { data: districts } = useDistricts();
  const { data: localities } = useLocalities();
  const { data: businessRows } = useActiveBusinesses();

  const district = (districts ?? []).find((d) => d.slug === districtSlug);
  const locality = (localities ?? []).find(
    (l) => l.district_slug === districtSlug && l.slug === localitySlug,
  );

  if (!district || !localitySlug) {
    return (
      <div className="container py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">Location not found</h1>
        <Link to="/directory" className="text-primary underline">
          Back to Directory
        </Link>
      </div>
    );
  }

  const locName = locality?.name ?? localitySlug;
  const businesses = (businessRows ?? [])
    .filter(
      (b) =>
        b.district_slug === district.slug && b.locality_slug === localitySlug,
    )
    .map(mapBusinessRow);

  return (
    <div className="container py-12">
      <SEOHead
        title={`Businesses in ${locName}, ${district.name}`}
        description={`Find local businesses in ${locName}, ${district.name}, Mauritius. Services, shops, restaurants and professionals in ${locName}.`}
        canonical={`/businesses/${district.slug}/${localitySlug}`}
      />
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Locations", to: "/locations" },
          { label: district.name, to: `/businesses/${district.slug}` },
          { label: locName },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Businesses in {locName}
        </h1>
        <p className="text-muted-foreground">
          {locName}, {district.name} — Mauritius
        </p>
      </div>

      {businesses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((b) => (
            <BusinessCard key={b.slug} business={b} />
          ))}
        </div>
      ) : (
        <EmptyDirectoryState context={`${locName}, ${district.name} yet`} />
      )}
    </div>
  );
}
