import { useState } from "react";
import {
  Star,
  Plus,
  Send,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  X,
  Upload,
  MessageSquare,
  CornerDownRight,
  Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { fireConfetti as confetti } from "@/lib/confetti";
import { BusinessReview } from "@/data/directory";

const TRACKING_ID = "tk_74661a21fec14063896988428f01f042";
const LOCATION_ID = "0EcSh6i97ofu8mXauM0m";
const PROJECT_ID = "1794246272879492560";

function getTrackingSessionId(): string {
  try {
    const sid = document.cookie.match(
      /(?:^|;\s*)__vibe_sid=([0-9a-f-]{36})(?:;|$)/,
    )?.[1];
    if (sid) return sid;
  } catch {}
  return crypto.randomUUID();
}

interface BusinessReviewsProps {
  businessName: string;
  initialReviews?: BusinessReview[];
  googleReviewLink?: string;
}

type StandardTrackingFieldKey = string;
type RegisteredCustomFieldId = string;
type TrackingCustomField = { value?: unknown; label: string };

const postTrackingEvent = (
  trackingPayload: Record<string, unknown> & {
    formData: Record<StandardTrackingFieldKey, unknown>;
    formLabels: Record<StandardTrackingFieldKey, string>;
  },
  options: {
    customFields?: Record<RegisteredCustomFieldId, TrackingCustomField>;
  } = {},
) => {
  const { customFields = {} } = options;
  const eventPayload = {
    ...trackingPayload,
    formData: { ...trackingPayload.formData },
    formLabels: { ...trackingPayload.formLabels },
  };
  const body = new FormData();

  for (const [key, field] of Object.entries(customFields)) {
    if (field.value === undefined) continue;
    eventPayload.formData[key] = field.value;
    eventPayload.formLabels[key] = field.label;
  }

  for (const key of Object.keys(eventPayload.formData)) {
    eventPayload.formLabels[key] ||= key;
  }

  body.append("event", JSON.stringify(eventPayload));

  fetch("https://backend.leadconnectorhq.com/external-tracking/events", {
    method: "POST",
    headers: {
      version: "2021-07-28",
    },
    body,
  }).catch(() => {});
};

export function BusinessReviews({
  businessName,
  initialReviews = [],
  googleReviewLink,
}: BusinessReviewsProps) {
  const [reviews, setReviews] = useState<BusinessReview[]>(initialReviews);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [reviewerRating, setReviewerRating] = useState(5);
  const [reviewerHoverRating, setReviewerHoverRating] = useState<number | null>(
    null,
  );
  const [reviewText, setReviewText] = useState("");
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Owner reply form state
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyName, setReplyName] = useState("Owner / Management");
  const [replyText, setReplyText] = useState("");

  // Calculate rating stats
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(
          1,
        )
      : null;

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length;
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    return { star, count, percentage };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewerEmail.trim() || !reviewText.trim()) {
      return;
    }

    setIsSubmitting(true);

    const trackingPayload = {
      type: "external_form_submission",
      timestamp: Date.now(),
      formId: "business-review-form",
      formData: {
        first_name: reviewerName.trim().split(" ")[0] || reviewerName.trim(),
        last_name: reviewerName.trim().split(" ").slice(1).join(" ") || "",
        email: reviewerEmail.trim(),
      },
      formLabels: {
        first_name: "First Name",
        last_name: "Last Name",
        email: "Email",
      },
      url: window.location.href,
      title: document.title,
      path: window.location.pathname,
      userAgent: navigator.userAgent,
      trackingId: TRACKING_ID,
      locationId: LOCATION_ID,
      projectId: PROJECT_ID,
      sessionId: getTrackingSessionId(),
      properties: {
        deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent)
          ? "mobile"
          : "desktop",
        source: "ai_studio",
        projectId: PROJECT_ID,
        formName: `Business Review - ${businessName}`,
      },
    };

    postTrackingEvent(trackingPayload, {
      customFields: {
        uQRjh1XYDKvC9iYTPAam: {
          value: reviewerRating,
          label: "Review Rating",
        },
        "1Jzzuzl9c7Wt6ADFnLwD": {
          value: businessName,
          label: "Reviewed Business",
        },
      },
    });

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (_) {}

    const newRev: BusinessReview = {
      id: `rev-${Date.now()}`,
      authorName: reviewerName.trim(),
      rating: reviewerRating,
      date: "Today",
      text: reviewText.trim(),
      photos: reviewPhotos.length > 0 ? [...reviewPhotos] : undefined,
      verified: true,
    };

    setReviews([newRev, ...reviews]);
    setIsSubmitting(false);
    setShowReviewForm(false);
    setReviewText("");
    setReviewPhotos([]);
  };

  const handlePostReply = (reviewId: string) => {
    if (!replyText.trim()) return;

    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            reply: {
              authorName: replyName.trim() || "Owner / Management",
              date: "Today",
              text: replyText.trim(),
            },
          };
        }
        return r;
      }),
    );

    setReplyingReviewId(null);
    setReplyText("");
  };

  return (
    <section className="space-y-6">
      {/* Header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            Customer Reviews
            {reviews.length > 0 && (
              <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {reviews.length}
              </span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real feedback from customers who visited or used services.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {googleReviewLink && (
            <Button variant="outline" size="sm" asChild>
              <a
                href={googleReviewLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Review on Google
              </a>
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => setShowReviewForm((v) => !v)}
            className="gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Write Review
          </Button>
        </div>
      </div>

      {/* Star Rating Distribution Breakdown */}
      {totalReviews > 0 && (
        <Card className="border bg-card/60">
          <CardContent className="p-5">
            <div className="grid sm:grid-cols-12 gap-6 items-center">
              {/* Score display */}
              <div className="sm:col-span-4 text-center sm:text-left sm:border-r sm:pr-6">
                <div className="flex items-baseline justify-center sm:justify-start gap-2">
                  <span className="text-4xl font-extrabold text-foreground">
                    {averageRating}
                  </span>
                  <span className="text-muted-foreground text-sm font-medium">
                    / 5.0
                  </span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1 my-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(Number(averageRating))
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Based on {totalReviews}{" "}
                  {totalReviews === 1 ? "review" : "reviews"}
                </p>
              </div>

              {/* Distribution bars */}
              <div className="sm:col-span-8 space-y-1.5">
                {distribution.map(({ star, count, percentage }) => (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-12 text-muted-foreground font-medium flex items-center gap-1">
                      {star}{" "}
                      <Star className="w-3 h-3 fill-primary text-primary" />
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-muted-foreground font-medium">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Write review form */}
      {showReviewForm && (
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
                onClick={() => setShowReviewForm(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label className="text-xs">Your Rating *</Label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled =
                      (reviewerHoverRating ?? reviewerRating) >= star;
                    return (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewerRating(star)}
                        onMouseEnter={() => setReviewerHoverRating(star)}
                        onMouseLeave={() => setReviewerHoverRating(null)}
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
                    {reviewerRating} of 5 stars
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="rev-name" className="text-xs">
                    Your Name *
                  </Label>
                  <Input
                    id="rev-name"
                    placeholder="e.g. Marie Dupont"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    required
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rev-email" className="text-xs">
                    Email Address *
                  </Label>
                  <Input
                    id="rev-email"
                    type="email"
                    placeholder="you@example.com"
                    value={reviewerEmail}
                    onChange={(e) => setReviewerEmail(e.target.value)}
                    required
                    className="h-9"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="rev-text" className="text-xs">
                  Your Review *
                </Label>
                <Textarea
                  id="rev-text"
                  rows={3}
                  placeholder={`Share your experience with ${businessName}...`}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                />
              </div>

              {/* Photo Upload Support */}
              <div className="space-y-2 border rounded-xl p-3 bg-muted/20">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-primary" /> Attach
                    Photos of Your Experience (Optional)
                  </Label>
                  {reviewPhotos.length > 0 && (
                    <span className="text-[10px] bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                      {reviewPhotos.length} attached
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
                      files.forEach((file) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          if (typeof reader.result === "string") {
                            setReviewPhotos((prev) => [
                              ...prev,
                              reader.result as string,
                            ]);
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

                {reviewPhotos.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
                    {reviewPhotos.map((photo, i) => (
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
                            setReviewPhotos((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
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
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReviewForm(false)}
                >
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
      )}

      {/* Reviews list */}
      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <Card key={rev.id} className="border shadow-none">
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">
                      {rev.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm leading-tight">
                          {rev.authorName}
                        </p>
                        {rev.verified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {rev.date}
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

                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                  {rev.text}
                </p>

                {/* Customer Uploaded Photos */}
                {rev.photos && rev.photos.length > 0 && (
                  <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1">
                    {rev.photos.map((photo, pIdx) => (
                      <div
                        key={pIdx}
                        className="w-20 h-20 rounded-lg overflow-hidden border bg-muted shrink-0"
                      >
                        <img
                          src={photo}
                          alt={`${rev.authorName} experience photo ${pIdx + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Public Owner Reply */}
                {rev.reply && (
                  <div className="bg-muted/40 border-l-2 border-primary rounded-r-lg p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-foreground font-semibold">
                      <CornerDownRight className="w-3.5 h-3.5 text-primary" />
                      <span>{rev.reply.authorName}</span>
                      <span className="text-[10px] text-muted-foreground font-normal">
                        • {rev.reply.date}
                      </span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed pl-5 whitespace-pre-line">
                      {rev.reply.text}
                    </p>
                  </div>
                )}

                {/* Owner Reply Button & Inline Form */}
                <div className="pt-1 flex items-center justify-between border-t border-muted/50 text-xs">
                  {!rev.reply && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-muted-foreground hover:text-primary gap-1 px-2"
                      onClick={() =>
                        setReplyingReviewId(
                          replyingReviewId === rev.id ? null : rev.id,
                        )
                      }
                    >
                      <MessageSquare className="w-3 h-3" /> Reply as Owner
                    </Button>
                  )}

                  {replyingReviewId === rev.id && (
                    <div className="w-full pt-2 space-y-2 border-t mt-2">
                      <div className="space-y-1">
                        <Label className="text-[11px]">
                          Representative / Title
                        </Label>
                        <Input
                          value={replyName}
                          onChange={(e) => setReplyName(e.target.value)}
                          placeholder="e.g. Owner / Management"
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px]">Public Reply</Label>
                        <Textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Thank ${rev.authorName} or address their feedback...`}
                          className="text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => setReplyingReviewId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => handlePostReply(rev.id)}
                        >
                          <Send className="w-3 h-3" /> Post Reply
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 px-4 border border-dashed rounded-xl bg-muted/20">
          <Star className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="font-semibold text-sm">No reviews yet</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
            Have you visited {businessName}? Be the first to share your
            experience with the community.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              size="sm"
              onClick={() => setShowReviewForm(true)}
              className="gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Write First Review
            </Button>
            {googleReviewLink && (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={googleReviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Review on
                  Google
                </a>
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
