import { Link } from "@/lib/router-compat";
import { Phone, MessageCircle, Globe, MapPin, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CardBookmarkButton } from "@/components/directory/BookmarkButton";
import {
  Business,
  getCategory,
  getDistrict,
  localityName,
  toTitleCase,
  buildWhatsAppUrl,
  buildTelUrl,
} from "@/data/directory";

export function BusinessCard({
  business,
  badge,
}: {
  business: Business;
  badge?: string;
}) {
  const category = getCategory(business.category);
  const district = getDistrict(business.district);
  const locName = localityName(business.district, business.locality);
  const telUrl = buildTelUrl(business.phone);
  const waUrl = buildWhatsAppUrl(business.whatsapp || business.phone);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
      {business.cover && (
        <div className="aspect-[16/9] bg-muted overflow-hidden relative">
          <img
            src={business.cover}
            alt={`${business.name} cover`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {badge && (
            <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-semibold px-2 py-0.5 rounded-md shadow">
              {badge}
            </span>
          )}
        </div>
      )}
      {badge && !business.cover && (
        <div className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1">
          {badge}
        </div>
      )}
      <CardContent className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-start gap-3">
          {business.logo ? (
            <img
              src={business.logo}
              alt={`${business.name} logo`}
              className="w-12 h-12 rounded-lg object-cover bg-muted"
              loading="lazy"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">
              {business.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-base leading-tight truncate">
              {business.name}
            </h3>
            <p className="text-xs text-muted-foreground">{category?.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" /> {locName}, {district?.name}
            </p>
          </div>
          {business.rating != null && (business.reviewCount ?? 0) > 0 && (
            <div className="flex items-center gap-1.5 text-xs font-semibold shrink-0">
              <span className="flex items-center gap-1 text-primary">
                <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                {business.rating}
              </span>
              <span className="text-[11px] font-normal text-muted-foreground bg-muted/80 px-1.5 py-0.5 rounded">
                ({business.reviewCount})
              </span>
            </div>
          )}
          <CardBookmarkButton businessId={business.id} />
        </div>

        {business.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {business.description}
          </p>
        )}

        {business.promoOffer && (
          <p className="text-xs font-medium text-primary bg-primary/10 rounded-md px-2 py-1">
            🎉 {business.promoOffer}
          </p>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {telUrl && (
            <Button size="sm" variant="outline" asChild className="h-8 px-3">
              <a href={telUrl}>
                <Phone className="w-3.5 h-3.5 mr-1" /> Call
              </a>
            </Button>
          )}
          {waUrl && (
            <Button size="sm" variant="outline" asChild className="h-8 px-3">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" />{" "}
                WhatsApp
              </a>
            </Button>
          )}
          {business.website && (
            <Button size="sm" variant="outline" asChild className="h-8 px-3">
              <a
                href={business.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe className="w-3.5 h-3.5 mr-1" /> Website
              </a>
            </Button>
          )}
          <Button size="sm" asChild className="h-8 px-3 ml-auto">
            <Link to={`/business/${business.slug}`}>View Profile</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function EmptyDirectoryState({ context }: { context?: string }) {
  return (
    <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-muted/20">
      <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
        <MapPin className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold mb-2">No businesses listed here yet</h3>
      <p className="text-muted-foreground max-w-md mx-auto mb-6">
        {context
          ? `There are no businesses in ${context} yet. Be one of the first to feature on Heapspark.`
          : "There are no businesses matching your search yet."}
      </p>
      <Button asChild>
        <Link to="/for-businesses">List Your Business</Link>
      </Button>
    </div>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: { label: string; to?: string }[];
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-sm text-muted-foreground mb-6 flex flex-wrap items-center gap-1.5"
    >
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {item.to ? (
            <Link
              to={item.to}
              className="hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground font-medium">{item.label}</span>
          )}
          {i < items.length - 1 && (
            <span className="text-muted-foreground/50">/</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export { toTitleCase };
