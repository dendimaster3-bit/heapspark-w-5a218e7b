import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";

/**
 * Dashboard empty state, styled like the site's "No businesses listed here yet"
 * card. Used by every dashboard page until its feature is built.
 */
export function DashboardEmptyState({
  title,
  description,
  ctaLabel,
  ctaTo,
}: {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaTo?: string;
}) {
  return (
    <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-muted/20">
      <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
        <MapPin className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <p className="text-muted-foreground max-w-md mx-auto mb-6">
        {description}
      </p>
      {ctaLabel && ctaTo && (
        <Button asChild>
          <Link to={ctaTo}>{ctaLabel}</Link>
        </Button>
      )}
    </div>
  );
}
