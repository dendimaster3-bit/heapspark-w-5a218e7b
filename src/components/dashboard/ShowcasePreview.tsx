import { Star, ExternalLink } from "lucide-react";
import type { ShowcaseRow } from "@/lib/showcase.functions";

function Stars({ rating, accent }: { rating: number; accent: string }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className="w-3.5 h-3.5"
          style={{
            color: accent,
            fill: s <= Math.round(rating) ? accent : "transparent",
          }}
        />
      ))}
    </div>
  );
}

export function ShowcasePreview({ showcase }: { showcase: ShowcaseRow }) {
  const accent = showcase.accent || "#fc6602";
  const isLight = showcase.theme === "light";
  const bg = isLight ? "#ffffff" : "#0a0a0a";
  const fg = isLight ? "#1a1a1a" : "#fafafa";
  const sub = isLight ? "#666666" : "#a0a0a0";

  // Mock data for preview
  const mockReviews = [
    {
      author_name: "Sarah",
      rating: 5,
      title: "Excellent service",
      body: "Highly recommend this business to everyone.",
      created_at: "2026-10-01",
    },
    {
      author_name: "James",
      rating: 4,
      title: "Very good",
      body: "Great experience overall, would use again.",
      created_at: "2026-09-20",
    },
    {
      author_name: "Priya",
      rating: 5,
      title: "Best in town",
      body: "Professional and friendly staff.",
      created_at: "2026-09-15",
    },
  ];

  return (
    <div
      className="rounded-xl p-4 w-full max-w-md mx-auto"
      style={{ background: bg, color: fg, fontFamily: "system-ui, sans-serif" }}
    >
      {/* Header: real overall rating */}
      <div
        className="flex items-center gap-3 pb-3 border-b"
        style={{ borderColor: isLight ? "#eee" : "#222" }}
      >
        <div className="flex items-center gap-1">
          <span className="text-2xl font-bold">4.9</span>
          <div className="flex flex-col">
            <Stars rating={5} accent={accent} />
            <span className="text-[10px]" style={{ color: sub }}>
              128 reviews
            </span>
          </div>
        </div>
      </div>

      {showcase.layout === "badge" && (
        <div className="flex items-center justify-center py-4 gap-2">
          <Stars rating={5} accent={accent} />
          <span className="font-bold text-lg">4.9</span>
          <span className="text-xs" style={{ color: sub }}>
            · 128 reviews
          </span>
        </div>
      )}

      {showcase.layout === "list" && (
        <div className="space-y-3 pt-3">
          {mockReviews.map((r, i) => (
            <div
              key={i}
              className="pb-3 border-b last:border-0"
              style={{ borderColor: isLight ? "#eee" : "#222" }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold">{r.author_name}</span>
                <Stars rating={r.rating} accent={accent} />
              </div>
              {r.title && (
                <p className="text-sm font-medium mb-0.5">{r.title}</p>
              )}
              <p className="text-xs" style={{ color: sub }}>
                {r.body}
              </p>
            </div>
          ))}
        </div>
      )}

      {showcase.layout === "grid" && (
        <div className="grid grid-cols-2 gap-2 pt-3">
          {mockReviews.slice(0, 2).map((r, i) => (
            <div
              key={i}
              className="rounded-lg p-2.5"
              style={{ background: isLight ? "#f7f7f7" : "#161616" }}
            >
              <Stars rating={r.rating} accent={accent} />
              <p className="text-xs font-medium mt-1">{r.title}</p>
              <p className="text-[10px] mt-0.5" style={{ color: sub }}>
                {r.author_name}
              </p>
            </div>
          ))}
        </div>
      )}

      {showcase.layout === "carousel" && (
        <div className="pt-3">
          <div
            className="rounded-lg p-3"
            style={{ background: isLight ? "#f7f7f7" : "#161616" }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold">
                {mockReviews[0].author_name}
              </span>
              <Stars rating={mockReviews[0].rating} accent={accent} />
            </div>
            <p className="text-sm font-medium">{mockReviews[0].title}</p>
            <p className="text-xs mt-1" style={{ color: sub }}>
              {mockReviews[0].body}
            </p>
          </div>
          <div className="flex justify-center gap-1 mt-2">
            {mockReviews.map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: i === 0 ? accent : sub }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Footer: always-on trust */}
      <div
        className="flex items-center justify-center gap-1.5 pt-3 mt-2 border-t"
        style={{ borderColor: isLight ? "#eee" : "#222" }}
      >
        <span className="text-[11px] font-semibold" style={{ color: sub }}>
          Reviewed on
        </span>
        <span className="text-[11px] font-bold" style={{ color: accent }}>
          HEAPSPARK
        </span>
        <span className="text-[11px]" style={{ color: sub }}>
          · Read all 128 reviews
        </span>
        <ExternalLink className="w-3 h-3" style={{ color: sub }} />
      </div>
    </div>
  );
}
