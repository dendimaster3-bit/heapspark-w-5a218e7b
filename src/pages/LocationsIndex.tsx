import { Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/directory/BusinessCard";
import { MapPin } from "lucide-react";
import { useDistricts, useLocalities } from "@/hooks/use-phase2b-data";
import { useActiveBusinesses } from "@/hooks/use-directory-data";

export default function LocationsIndex() {
  const { data: districts } = useDistricts();
  const { data: localities } = useLocalities();
  const { data: businessRows } = useActiveBusinesses();

  // live count of active businesses per district
  const countByDistrict = new Map<string, number>();
  for (const b of businessRows ?? []) {
    countByDistrict.set(
      b.district_slug,
      (countByDistrict.get(b.district_slug) ?? 0) + 1,
    );
  }

  return (
    <div className="container py-12">
      <SEOHead
        title="Businesses by Location in Mauritius"
        description="Browse businesses across all 9 districts of Mauritius — Port Louis, Pamplemousses, Flacq, Plaines Wilhems, Black River and more."
        canonical="/locations"
      />
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Locations" }]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Explore Businesses Across Mauritius
        </h1>
        <p className="text-muted-foreground">
          Browse businesses by district and locality across all 9 districts of
          Mauritius.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {(districts ?? []).map((d) => {
          const districtLocals = (localities ?? []).filter(
            (l) => l.district_slug === d.slug,
          );
          const count = countByDistrict.get(d.slug) ?? 0;
          return (
            <Card
              key={d.slug}
              className="hover:border-primary/50 transition-colors"
            >
              <CardContent className="p-5">
                <Link
                  to={`/businesses/${d.slug}`}
                  className="flex items-center gap-2 mb-3"
                >
                  <MapPin className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-lg hover:text-primary transition-colors">
                    {d.name}
                  </h2>
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-medium">
                    {count} {count === 1 ? "business" : "businesses"}
                  </span>
                </Link>
                <div className="flex flex-wrap gap-1.5">
                  {districtLocals.slice(0, 8).map((l) => (
                    <Link
                      key={`${l.district_slug}-${l.slug}`}
                      to={`/businesses/${d.slug}/${l.slug}`}
                      className="text-xs px-2 py-1 rounded-md bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      {l.name}
                    </Link>
                  ))}
                  {districtLocals.length > 8 && (
                    <Link
                      to={`/businesses/${d.slug}`}
                      className="text-xs px-2 py-1 rounded-md bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      +{districtLocals.length - 8} more
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
