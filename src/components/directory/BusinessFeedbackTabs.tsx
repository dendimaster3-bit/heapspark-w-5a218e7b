import { useState } from "react";
import {
  AlertCircle,
  Lightbulb,
  MessageSquare,
  Star,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { WriteReviewForm } from "./WriteReviewForm";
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
  const [activeTab, setActiveTab] = useState<TabKey>("report_issue");
  const [authOpen, setAuthOpen] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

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
    setActiveTab(tab);
  };

  const waMessage = encodeURIComponent(
    `Hi ${businessName}, I have some feedback for you:\n\n${
      activeTab === "report_issue"
        ? "Issue"
        : activeTab === "request_feature"
          ? "Feature request"
          : "Feedback"
    }`,
  );
  const waLink = whatsappUrl
    ? `${whatsappUrl}${whatsappUrl.includes("?") ? "&" : "?"}text=${waMessage}`
    : undefined;

  const tabDescriptions: Record<Exclude<TabKey, "leave_review">, string> = {
    report_issue: `Report a problem you encountered with ${businessName} — they'll reply directly on WhatsApp.`,
    request_feature: `Suggest a new product, service or feature you'd love to see from ${businessName}.`,
    share_feedback: `Share your general thoughts and suggestions with ${businessName} on WhatsApp.`,
  };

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

      {/* WhatsApp chat for report / feature / feedback */}
      {!showReviewForm && activeTab !== "leave_review" && (
        <Card className="border bg-card">
          <CardContent className="p-6 space-y-5 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#25D366]/10 flex items-center justify-center">
              <MessageCircle className="w-7 h-7 text-[#25D366]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">
                Chat with {businessName} on WhatsApp
              </h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                {tabDescriptions[activeTab as Exclude<TabKey, "leave_review">]}
              </p>
            </div>

            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#25D366] text-white font-semibold hover:bg-[#1da851] transition-colors text-sm"
              >
                <MessageCircle className="w-5 h-5" />
                Chat via WhatsApp
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">
                {businessName} hasn't shared a WhatsApp number yet.
              </p>
            )}

            <p className="text-[11px] text-muted-foreground">
              Your message opens pre-filled in WhatsApp — just hit send. The
              business replies directly to you.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Auth dialog for unsigned visitors clicking Leave review */}
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </section>
  );
}
