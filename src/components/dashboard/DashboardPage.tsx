import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";

/**
 * Generic dashboard sub-page with an empty state. Each nav item maps to one
 * of these until its feature is built in a later phase.
 */
export function DashboardPage({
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
    <DashboardEmptyState
      title={title}
      description={description}
      ctaLabel={ctaLabel}
      ctaTo={ctaTo}
    />
  );
}
