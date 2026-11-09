import { Link } from "@/lib/router-compat";
import { SEOHead } from "@/components/SEOHead";
import { DISTRICTS, localityName } from "@/data/directory";
import { Card, CardContent } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/directory/BusinessCard";
import { MapPin } from "lucide-react";

export default function LocationsIndex() {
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
        {DISTRICTS.map((d) => (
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
              </Link>
              <div className="flex flex-wrap gap-1.5">
                {d.localities.slice(0, 8).map((l) => (
                  <Link
                    key={l}
                    to={`/businesses/${d.slug}/${l}`}
                    className="text-xs px-2 py-1 rounded-md bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    {localityName(d.slug, l)}
                  </Link>
                ))}
                {d.localities.length > 8 && (
                  <Link
                    to={`/businesses/${d.slug}`}
                    className="text-xs px-2 py-1 rounded-md bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    +{d.localities.length - 8} more
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
