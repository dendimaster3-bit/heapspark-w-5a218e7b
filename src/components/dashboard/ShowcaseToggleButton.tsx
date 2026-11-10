import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Award, Check, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  getOwnerShowcases,
  getShowcaseItems,
  addShowcaseItemFn,
  removeShowcaseItemFn,
} from "@/lib/showcase.functions";
import { toast } from "sonner";

/**
 * "Add to showcase" / "In showcase" button shown on each review in
 * Business mode > Reviews. Opens a dialog listing the owner's showcases
 * with toggle checkboxes.
 */
export function ShowcaseToggleButton({
  reviewId,
  businessId,
}: {
  reviewId: string;
  businessId: string;
}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const fetchShowcases = useServerFn(getOwnerShowcases);
  const fetchItems = useServerFn(getShowcaseItems);
  const addFn = useServerFn(addShowcaseItemFn);
  const removeFn = useServerFn(removeShowcaseItemFn);

  const { data: showcases = [] } = useQuery({
    queryKey: ["owner-showcases"],
    queryFn: () => fetchShowcases(),
    staleTime: 1000 * 30,
  });

  // Only show showcases for this business
  const businessShowcases = showcases.filter(
    (s) => s.business_id === businessId,
  );

  const { data: itemsMap = {} } = useQuery({
    queryKey: ["showcase-items-all", businessId],
    queryFn: async () => {
      const map: Record<string, Set<string>> = {};
      for (const sc of businessShowcases) {
        const items = await fetchItems({ data: { showcase_id: sc.id } });
        map[sc.id] = new Set(items.map((i) => i.review_id));
      }
      return map;
    },
    enabled: open && businessShowcases.length > 0,
    staleTime: 1000 * 10,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({
      showcaseId,
      add,
    }: {
      showcaseId: string;
      add: boolean;
    }) => {
      if (add) {
        return addFn({
          data: { showcase_id: showcaseId, review_id: reviewId },
        });
      }
      return removeFn({
        data: { showcase_id: showcaseId, review_id: reviewId },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["showcase-items-all", businessId],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (businessShowcases.length === 0) return null;

  const inAny = businessShowcases.some((s) => itemsMap[s.id]?.has(reviewId));

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="text-xs text-muted-foreground hover:text-primary gap-1"
        onClick={() => setOpen(true)}
      >
        <Award className="w-3 h-3" />
        {inAny ? "In showcase" : "Add to showcase"}
        <ChevronDown className="w-3 h-3" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to review showcase</DialogTitle>
            <DialogDescription>
              Toggle which showcases display this review.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {businessShowcases.map((sc) => {
              const checked = itemsMap[sc.id]?.has(reviewId) ?? false;
              return (
                <label
                  key={sc.id}
                  className="flex items-center justify-between rounded-lg border p-3 cursor-pointer hover:bg-muted/50"
                >
                  <div>
                    <p className="text-sm font-medium">{sc.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {sc.layout} · {sc.selection_mode}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={toggleMutation.isPending}
                    onClick={() =>
                      toggleMutation.mutate({
                        showcaseId: sc.id,
                        add: !checked,
                      })
                    }
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      checked
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                    }`}
                  >
                    {checked ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </button>
                </label>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
