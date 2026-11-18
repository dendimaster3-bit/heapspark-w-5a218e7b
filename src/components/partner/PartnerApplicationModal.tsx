import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useServerFn } from "@tanstack/react-start";
import { submitPartnerApplication } from "@/lib/partner.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import type { PartnerSlotItem } from "@/lib/partner.types";

interface PartnerApplicationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slot?: PartnerSlotItem | null;
  categorySlug?: string;
  categoryName?: string;
  isNewSubcategory?: boolean;
  onSuccess?: () => void;
}

export function PartnerApplicationModal({
  open,
  onOpenChange,
  slot,
  categorySlug = "",
  categoryName = "",
  isNewSubcategory = false,
  onSuccess,
}: PartnerApplicationModalProps) {
  const { user } = useAuthSession();
  const submitApp = useServerFn(submitPartnerApplication);

  const [applicantName, setApplicantName] = useState(
    user?.user_metadata?.full_name || "",
  );
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [suggestedSubcat, setSuggestedSubcat] = useState("");
  const [websiteSocial, setWebsiteSocial] = useState("");
  const [goals, setGoals] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const kind = isNewSubcategory
    ? "new_subcategory"
    : slot?.status === "available"
      ? "claim"
      : "waitlist";

  const subcategoryName = isNewSubcategory
    ? suggestedSubcat
    : slot?.subcategory_name || "";
  const subcategorySlug = isNewSubcategory
    ? suggestedSubcat
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
    : slot?.subcategory_slug || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error("Please agree to the partnership terms");
      return;
    }
    if (isNewSubcategory && !suggestedSubcat.trim()) {
      toast.error("Please enter your suggested subcategory name");
      return;
    }
    setLoading(true);
    try {
      await submitApp({
        data: {
          slot_id: slot?.id,
          category_slug: slot?.category_slug || categorySlug,
          subcategory_slug: subcategorySlug || "suggested",
          subcategory_name: subcategoryName || "Suggested Subcategory",
          kind,
          applicant_name: applicantName,
          business_name: businessName,
          applicant_phone: phone,
          applicant_email: email,
          website_social: websiteSocial,
          goals,
          agreed_terms: agreed,
          userId: user?.id || null,
        },
      });

      // Track in external CRM
      fetch("https://backend.leadconnectorhq.com/external-tracking/events", {
        method: "POST",
        headers: { version: "2021-07-28" },
        body: (() => {
          const fd = new FormData();
          fd.append(
            "event",
            JSON.stringify({
              type: "external_form_submission",
              timestamp: Date.now(),
              formId: "partner-application",
              formData: {
                first_name: applicantName,
                email,
                phone,
                organization: businessName,
                website: websiteSocial,
              },
              formLabels: {
                first_name: "Full Name",
                email: "Email",
                phone: "Phone / WhatsApp",
                organization: "Business Name",
                website: "Website / Social",
              },
              url: window.location.href,
              title: document.title,
              path: window.location.pathname,
              userAgent: navigator.userAgent,
              trackingId: "tk_74661a21fec14063896988428f01f042",
              locationId: "0EcSh6i97ofu8mXauM0m",
              projectId: "1794246272879492560",
              properties: {
                source: "ai_studio",
                formName: "Partner Application",
                kind,
                category: categoryName || slot?.category_slug,
                subcategory: subcategoryName,
              },
            }),
          );
          return fd;
        })(),
      }).catch(() => {});

      setSubmitted(true);
      toast.success(
        kind === "claim"
          ? "Application submitted! Slot is now Under Review."
          : "Added to the waitlist!",
      );
      onSuccess?.();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit application",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setSubmitted(false);
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg bg-zinc-950 border-zinc-800 text-white p-6 max-h-[90vh] overflow-y-auto">
        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <DialogTitle className="text-2xl font-bold text-white">
              {kind === "claim"
                ? "Application Received"
                : "You're on the Waitlist"}
            </DialogTitle>
            <DialogDescription className="text-zinc-400 max-w-sm mx-auto">
              {kind === "claim"
                ? `Your application for ${subcategoryName} in ${categoryName || slot?.category_slug} is being reviewed. The slot is temporarily marked Under Review. We'll contact you within 2 working days.`
                : `We received your request for ${subcategoryName}. We'll notify you as soon as this slot opens up before anyone else can apply.`}
            </DialogDescription>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 mt-4"
              onClick={handleClose}
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                {kind === "claim"
                  ? "Claim Partner Slot"
                  : kind === "waitlist"
                    ? "Join Slot Waitlist"
                    : "Suggest a Subcategory"}
              </div>
              <DialogTitle className="text-xl font-bold text-white">
                {isNewSubcategory
                  ? "Suggest a New Subcategory"
                  : `${subcategoryName} · ${categoryName || slot?.category_slug}`}
              </DialogTitle>
              <DialogDescription className="text-zinc-400 text-sm">
                {kind === "claim"
                  ? "Submitting places this slot Under Review. Once approved, the exclusive slot is yours for Rs 5,000/month."
                  : "Join the waitlist. You will have priority notice if this slot becomes available."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              {isNewSubcategory && (
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">
                    Suggested Subcategory Name
                  </Label>
                  <Input
                    required
                    placeholder="e.g. Vintage clothing, Ceramic pottery..."
                    value={suggestedSubcat}
                    onChange={(e) => setSuggestedSubcat(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">
                    Your Full Name
                  </Label>
                  <Input
                    required
                    placeholder="John Doe"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">Business Name</Label>
                  <Input
                    required
                    placeholder="Acme Co."
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">
                    Phone / WhatsApp
                  </Label>
                  <Input
                    required
                    placeholder="+230 5XXX XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">Email</Label>
                  <Input
                    required
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-zinc-300 text-xs">
                  Website or Social Media Page
                </Label>
                <Input
                  placeholder="https://facebook.com/yourbusiness"
                  value={websiteSocial}
                  onChange={(e) => setWebsiteSocial(e.target.value)}
                  className="bg-zinc-900 border-zinc-800 text-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-zinc-300 text-xs">
                  What are your main growth goals?
                </Label>
                <Textarea
                  placeholder="e.g. We want to increase weekend bookings and build our local reputation..."
                  rows={2}
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  className="bg-zinc-900 border-zinc-800 text-white resize-none"
                />
              </div>

              <div className="flex items-start gap-2 pt-2">
                <Checkbox
                  id="partner-terms"
                  checked={agreed}
                  onCheckedChange={(c) => setAgreed(!!c)}
                  className="mt-0.5 border-zinc-700 data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500"
                />
                <label
                  htmlFor="partner-terms"
                  className="text-xs text-zinc-400 leading-tight cursor-pointer"
                >
                  I understand the partnership is Rs 5,000/month and the slot is
                  mine only once Heapspark approves it.
                </label>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading || !agreed}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold h-11"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                      Submitting...
                    </>
                  ) : kind === "claim" ? (
                    "Submit Application (Rs 5,000/mo)"
                  ) : kind === "waitlist" ? (
                    "Join Waitlist"
                  ) : (
                    "Submit Suggestion"
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
