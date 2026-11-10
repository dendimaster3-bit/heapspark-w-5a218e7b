import { Star, CheckCircle2, Pencil, Flag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { ReviewRow } from "@/lib/reviews.functions";

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function ReviewCard({
  rev,
  isMine,
  onReport,
}: {
  rev: ReviewRow;
  isMine: boolean;
  onReport: () => void;
}) {
  const verified = rev.source === "nfc" || rev.verified;
  return (
    <Card className="border shadow-none">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {rev.author_avatar_url ? (
              <img
                src={rev.author_avatar_url}
                alt={rev.author_name}
                className="w-9 h-9 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">
                {rev.author_name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-sm leading-tight">
                  {rev.author_name}
                </p>
                {verified && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                  </span>
                )}
                {isMine && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                    <Pencil className="w-2.5 h-2.5" /> Yours
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDate(rev.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  star <= rev.rating
                    ? "fill-primary text-primary"
                    : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
        </div>

        {rev.title && <p className="font-semibold text-sm">{rev.title}</p>}
        <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
          {rev.body}
        </p>

        {rev.photos && rev.photos.length > 0 && (
          <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1">
            {rev.photos.map((photo, pIdx) => (
              <div
                key={pIdx}
                className="w-20 h-20 rounded-lg overflow-hidden border bg-muted shrink-0"
              >
                <img
                  src={photo}
                  alt={`${rev.author_name} experience photo ${pIdx + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        {rev.reply && (
          <div className="bg-muted/40 border-l-2 border-primary rounded-r-lg p-3 text-xs space-y-1">
            <div className="flex items-center gap-1.5 text-foreground font-semibold">
              <span>Owner / Management</span>
              {rev.reply_at && (
                <span className="text-[10px] text-muted-foreground font-normal">
                  • {formatDate(rev.reply_at)}
                </span>
              )}
            </div>
            <p className="text-muted-foreground leading-relaxed pl-0.5 whitespace-pre-line">
              {rev.reply}
            </p>
          </div>
        )}

        {!isMine && (
          <div className="pt-1 flex items-center justify-end border-t border-muted/50 text-xs">
            <button
              type="button"
              onClick={onReport}
              className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 px-2 py-1"
            >
              <Flag className="w-3 h-3" /> Report
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
