/**
 * Bookmark button for business cards. Shows for signed-in users only.
 * Toggles the saved_businesses row for the current user (RLS-enforced).
 */
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useSavedBusinessIds,
  useToggleSavedBusiness,
} from "@/hooks/use-saved-businesses";

export function CardBookmarkButton({ businessId }: { businessId?: string }) {
  const { has, enabled, loading } = useSavedBusinessIds();
  const toggle = useToggleSavedBusiness();

  if (!enabled || loading || !businessId) return null;

  const saved = has(businessId);

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={saved ? "Remove from saved" : "Save business"}
      aria-pressed={saved}
      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-primary"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle.mutate({ businessId, save: !saved });
      }}
    >
      {saved ? (
        <BookmarkCheck className="w-4 h-4 fill-primary text-primary" />
      ) : (
        <Bookmark className="w-4 h-4" />
      )}
    </Button>
  );
}
