import { Rocket, Sparkles, X } from "lucide-react";
import { useState } from "react";
import type { RoadmapItem } from "@/lib/roadmap.server";

export interface ReleaseNotesBannerProps {
  shippedItems: RoadmapItem[];
  businessName: string;
}

export function ReleaseNotesBanner({
  shippedItems,
  businessName,
}: ReleaseNotesBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || shippedItems.length === 0) return null;

  // Show the 3 most recently shipped
  const recent = [...shippedItems]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 3);

  return (
    <div className="rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 via-primary/5 to-transparent p-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Rocket className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-bold text-foreground">
              🚀 Recently Shipped
            </h3>
            <span className="text-[11px] text-muted-foreground">
              Latest updates from {businessName}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              >
                <Sparkles className="w-3 h-3" />
                {item.title}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
