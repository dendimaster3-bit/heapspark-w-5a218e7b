import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star, Send, Sparkles, X, Upload, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { fireConfetti as confetti } from "@/lib/confetti";
import { submitCrmForm } from "@/lib/crm";
import { submitReview } from "@/lib/reviews.functions";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";

interface WriteReviewFormProps {
  businessId: string;
  businessName: string;
  businessSlug: string;
  user: User | null;
  source: "profile" | "widget" | "nfc";
  onClose: () => void;
}

export function WriteReviewForm({
  businessId,
  businessName,
  businessSlug,
  user,
  source,
  onClose,
}: WriteReviewFormProps) {
  const queryClient = useQueryClient();
  const submitReviewFn = useServerFn(submitReview);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createMutation = useMutation({
    mutationFn: async () => {
      return submitReviewFn({
        data: {
          business_id: businessId,
          rating,
          title: title.trim(),
          body: body.trim(),
          photos: photos.length > 0 ? photos : undefined,
          source,
          author_name:
            (user?.user_metadata?.full_name as string) ||
            user?.email?.split("@")[0] ||
            "Anonymous",
          author_avatar_url:
            (user?.user_metadata?.avatar_url as string) ?? null,
        },
      });
    },
    onSuccess: () => {
      toast.success("Thank you! Your review has been posted.");
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      } catch {}
      queryClient.invalidateQueries({ queryKey: ["reviews", businessId] });
      queryClient.invalidateQueries({ queryKey: ["business", businessSlug] });
      onClose();
      submitCrmForm("business-review-form", [
        {
          key: "first_name",
          label: "First Name",
          value: (
            (user?.user_metadata?.full_name as string) ||
            user?.email ||
            ""
          ).split(" ")[0],
        },
        { key: "email", label: "Email", value: user?.email },
        { key: "review_rating", label: "Review Rating", value: rating },
        {
          key: "reviewed_business",
          label: "Reviewed Business",
          value: businessName,
        },
      ]);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || body.trim().length < 30) {
      toast.error("Please add a title and a review of at least 30 characters.");
      return;
    }
    setIsSubmitting(true);
    createMutation.mutateAsync().finally(() => setIsSubmitting(false));
  };

  return (
    <Card className="border-primary/40 bg-card shadow-xs animate-in fade-in-50 duration-200">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-primary" /> Leave a Review for{" "}
            {businessName}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs">Your Rating *</Label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = (hoverRating ?? rating) >= star;
                return (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-1 focus:outline-hidden"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        isFilled
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/40"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="text-xs font-medium ml-2 text-muted-foreground">
                {rating} of 5 stars
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="rev-title" className="text-xs">
              Review Title *
            </Label>
            <Input
              id="rev-title"
              placeholder="Summarise your experience"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="h-9"
              maxLength={200}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="rev-text" className="text-xs">
              Your Review * (min 30 characters)
            </Label>
            <Textarea
              id="rev-text"
              rows={3}
              placeholder={`Share your experience with ${businessName}...`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              minLength={30}
              maxLength={5000}
            />
            <p className="text-[11px] text-muted-foreground text-right">
              {body.length} characters
            </p>
          </div>

          <div className="space-y-2 border rounded-xl p-3 bg-muted/20">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-primary" /> Attach Photos
                (Optional, up to 3)
              </Label>
              {photos.length > 0 && (
                <span className="text-[10px] bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                  {photos.length} attached
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="review-photos-input"
                className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 border rounded-lg bg-card hover:bg-muted text-xs font-medium transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-primary" />
                Upload Photos
              </label>
              <input
                id="review-photos-input"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  const remaining = 3 - photos.length;
                  files.slice(0, remaining).forEach((file) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      if (typeof reader.result === "string") {
                        setPhotos((prev) =>
                          [...prev, reader.result as string].slice(0, 3),
                        );
                      }
                    };
                    reader.readAsDataURL(file);
                  });
                }}
              />
              <span className="text-[11px] text-muted-foreground">
                Photos of dishes, store, atmosphere or results
              </span>
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                {photos.map((photo, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-lg overflow-hidden border bg-muted"
                  >
                    <img
                      src={photo}
                      alt={`Review attachment ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 hover:bg-black"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
