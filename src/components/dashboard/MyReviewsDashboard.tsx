import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Star, Trash2, Pencil, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getMyReviews,
  editReview,
  removeReview,
} from "@/lib/reviews.functions";
import { toast } from "sonner";

type MyReview = Awaited<ReturnType<typeof getMyReviews>>[number];

export function MyReviewsDashboard() {
  const fetchMyReviews = useServerFn(getMyReviews);
  const editReviewFn = useServerFn(editReview);
  const removeReviewFn = useServerFn(removeReview);
  const queryClient = useQueryClient();

  const { data: reviews = [] } = useQuery({
    queryKey: ["my-reviews"],
    queryFn: () => fetchMyReviews(),
    staleTime: 1000 * 30,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const editMutation = useMutation({
    mutationFn: () =>
      editReviewFn({
        data: {
          review_id: editingId!,
          rating: editRating,
          title: editTitle.trim(),
          body: editBody.trim(),
        },
      }),
    onSuccess: () => {
      toast.success("Review updated.");
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      setEditingId(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeReviewFn({ data: { review_id: id } }),
    onSuccess: () => {
      toast.success("Review deleted.");
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      setDeletingId(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const openEdit = (rev: MyReview) => {
    setEditingId(rev.id);
    setEditRating(rev.rating);
    setEditTitle(rev.title);
    setEditBody(rev.body);
  };

  if (reviews.length === 0) {
    return (
      <DashboardEmptyState
        title="No reviews yet"
        description="Reviews you write for businesses on Heapspark will appear here. Browse the directory and share your experiences."
        ctaLabel="Browse directory"
        ctaTo="/directory"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My reviews</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Reviews you've written. Edit or delete any of them anytime.
        </p>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <Card key={rev.id} className="border shadow-none">
            <CardContent className="p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link
                    to={`/business/${rev.business_slug}`}
                    className="font-semibold text-sm hover:text-primary"
                  >
                    {rev.business_name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {new Date(rev.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {rev.title && (
                <p className="font-semibold text-sm">{rev.title}</p>
              )}
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                {rev.body}
              </p>
              {rev.reply && (
                <div className="bg-muted/40 border-l-2 border-primary rounded-r-lg p-3 text-xs">
                  <p className="text-foreground font-semibold mb-1">
                    Owner reply
                  </p>
                  <p className="text-muted-foreground whitespace-pre-line">
                    {rev.reply}
                  </p>
                </div>
              )}
              <div className="flex items-center gap-2 border-t pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5"
                  onClick={() => openEdit(rev)}
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-destructive hover:text-destructive gap-1.5"
                  onClick={() => setDeletingId(rev.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editingId} onOpenChange={(o) => !o && setEditingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit your review</DialogTitle>
            <DialogDescription>
              Update your rating or the text of your review.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label className="text-xs">Rating</Label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setEditRating(s)}
                    className="p-1"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        s <= editRating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/40"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Title</Label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                maxLength={200}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Review (min 30 characters)</Label>
              <Textarea
                rows={4}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                minLength={30}
                maxLength={5000}
              />
              <p className="text-[11px] text-muted-foreground text-right">
                {editBody.length} characters
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingId(null)}
            >
              <X className="w-3.5 h-3.5 mr-1" /> Cancel
            </Button>
            <Button
              size="sm"
              disabled={isSaving || editBody.trim().length < 30}
              onClick={() => {
                setIsSaving(true);
                editMutation.mutateAsync().finally(() => setIsSaving(false));
              }}
              className="gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {isSaving ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog
        open={!!deletingId}
        onOpenChange={(o) => !o && setDeletingId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this review?</DialogTitle>
            <DialogDescription>
              This can't be undone. The review and its owner reply will be
              permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeletingId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={deleteMutation.isPending}
              onClick={() => deletingId && deleteMutation.mutate(deletingId)}
              className="gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
