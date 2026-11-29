import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertCircle,
  Lightbulb,
  MessageSquare,
  Star,
  Send,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { WriteReviewForm } from "./WriteReviewForm";
import {
  submitInlineFeedback,
  submitInlineFeedbackAuthed,
} from "@/lib/widget.functions";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";

type TabKey =
  "report_issue" | "request_feature" | "share_feedback" | "leave_review";

const TABS: { key: TabKey; label: string; icon: typeof AlertCircle }[] = [
  { key: "report_issue", label: "Report issue", icon: AlertCircle },
  { key: "request_feature", label: "Request feature", icon: Lightbulb },
  { key: "share_feedback", label: "Share feedback", icon: MessageSquare },
  { key: "leave_review", label: "Leave review", icon: Star },
];

interface BusinessFeedbackTabsProps {
  businessId: string;
  businessName: string;
  businessSlug: string;
  user: User | null;
  whatsappUrl?: string;
}

export function BusinessFeedbackTabs({
  businessId,
  businessName,
  businessSlug,
  user,
  whatsappUrl,
}: BusinessFeedbackTabsProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabKey>("report_issue");
  const [authOpen, setAuthOpen] = useState(false);

  // Feedback form state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [email, setEmail] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submitGuestFn = useServerFn(submitInlineFeedback);
  const submitAuthedFn = useServerFn(submitInlineFeedbackAuthed);

  const feedbackMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        business_id: businessId,
        type: activeTab as
          "report_issue" | "request_feature" | "share_feedback",
        title: title.trim(),
        body: body.trim() || undefined,
        page_url:
          typeof window !== "undefined" ? window.location.href : undefined,
        email: user ? (user.email ?? undefined) : email.trim() || undefined,
        author_name:
          (user?.user_metadata?.full_name as string | undefined) ||
          (user?.email ? user.email.split("@")[0] : undefined),
      };
      if (user) {
        return submitAuthedFn({ data: payload });
      }
      return submitGuestFn({ data: payload });
    },
    onSuccess: () => {
      toast.success("Thank you! Your feedback has been sent to the business.");
      setSubmitted(true);
      setTitle("");
      setBody("");
      setEmail("");
      queryClient.invalidateQueries({
        queryKey: ["owner-feedback", businessId],
      });
      queryClient.invalidateQueries({ queryKey: ["my-feedback"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please add a title.");
      return;
    }
    if (!user && !email.trim()) {
      toast.error("Please enter your email so the business can reply.");
      return;
    }
    feedbackMutation.mutate();
  };

  const handleTabClick = (tab: TabKey) => {
    if (tab === "leave_review") {
      if (!user) {
        setAuthOpen(true);
        return;
      }
      setShowReviewForm((v) => !v);
      return;
    }
    setShowReviewForm(false);
    setSubmitted(false);
    setActiveTab(tab);
  };

  const waMessage = encodeURIComponent(
    `Hi ${businessName}, I have some feedback for you:\n\n${activeTab === "report_issue" ? "Issue" : activeTab === "request_feature" ? "Feature request" : "Feedback"}: ${title.trim()}${body.trim() ? `\n\n${body.trim()}` : ""}`,
  );
  const waLink = whatsappUrl ? `${whatsappUrl}?text=${waMessage}` : undefined;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" /> Feedback
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Report an issue, request a feature, share feedback or leave a review
          for {businessName}.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-1.5 border-b pb-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeTab === tab.key &&
            !(tab.key === "leave_review" && showReviewForm);
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabClick(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Leave review form */}
      {showReviewForm && user && (
        <WriteReviewForm
          businessId={businessId}
          businessName={businessName}
          businessSlug={businessSlug}
          user={user}
          source="profile"
          onClose={() => setShowReviewForm(false)}
        />
      )}

      {/* Feedback forms (report / feature / share) */}
      {!showReviewForm && activeTab !== "leave_review" && !submitted && (
        <Card className="border bg-card">
          <CardContent className="p-5">
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label className="text-xs">
                  {activeTab === "report_issue"
                    ? "What issue did you encounter? *"
                    : activeTab === "request_feature"
                      ? "What feature would you like? *"
                      : "Your feedback *"}
                </Label>
                <Input
                  placeholder="Brief title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={200}
                  className="h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Details (optional)</Label>
                <Textarea
                  rows={3}
                  placeholder="Add more detail so the business can help…"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={5000}
                />
              </div>

              {!user && (
                <div className="space-y-1">
                  <Label className="text-xs">Your email *</Label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-9"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    So the business can reply to you.
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-[11px] text-muted-foreground">
                  Your feedback is sent to {businessName} directly.
                </p>
                <Button
                  type="submit"
                  size="sm"
                  disabled={feedbackMutation.isPending}
                  className="gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {feedbackMutation.isPending ? "Sending…" : "Submit"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Success state: redirect to WhatsApp */}
      {!showReviewForm && submitted && (
        <Card className="border bg-card">
          <CardContent className="p-6 space-y-4 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-lg">Feedback sent!</h3>
            <p className="text-sm text-muted-foreground">
              Your feedback has been delivered to {businessName}. Send them a
              direct WhatsApp message to follow up — they&apos;ll reply faster.
            </p>
            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] text-white font-semibold hover:bg-[#1da851] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">
                This business hasn&apos;t shared a WhatsApp number yet.
              </p>
            )}
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="block mx-auto text-xs text-muted-foreground hover:text-foreground underline"
            >
              Send another
            </button>
          </CardContent>
        </Card>
      )}

      {/* Auth dialog for unsigned visitors clicking Leave review */}
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </section>
  );
}
