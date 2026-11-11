/**
 * Mauritius flag drawn in SVG (no emoji) inside a rounded badge.
 * Used in the homepage hero.
 */
export function MauritiusFlagBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium ${className}`}
    >
      <svg
        width="20"
        height="14"
        viewBox="0 0 20 14"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mauritius flag"
        role="img"
      >
        <rect width="20" height="3.5" y="0" fill="#EA2821" />
        <rect width="20" height="3.5" y="3.5" fill="#1A206D" />
        <rect width="20" height="3.5" y="7" fill="#FFB81C" />
        <rect width="20" height="3.5" y="10.5" fill="#00A551" />
      </svg>
      Mauritius
    </span>
  );
}
