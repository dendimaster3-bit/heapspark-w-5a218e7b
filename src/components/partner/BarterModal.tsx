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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useServerFn } from "@tanstack/react-start";
import { submitBarterDeal } from "@/lib/partner.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { toast } from "sonner";
import { CheckCircle2, Handshake, Loader2 } from "lucide-react";

interface BarterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function BarterModal({
  open,
  onOpenChange,
  onSuccess,
}: BarterModalProps) {
  const { user } = useAuthSession();
  const submitDeal = useServerFn(submitBarterDeal);

  const [applicantName, setApplicantName] = useState(
    user?.user_metadata?.full_name || "",
  );
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [offerDesc, setOfferDesc] = useState("");
  const [estValue, setEstValue] = useState<number | "">("");
  const [frequency, setFrequency] = useState<
    "monthly" | "one_time" | "quarterly"
  >("monthly");
  const [requestedPerks, setRequestedPerks] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const perksList = [
    "Blaze membership",
    "Main Ad spot",
    "Category Spot",
    "5-page Smart Website",
    "Featured on homepage",
    "Social media promotion",
    "Launchpad launch",
  ];

  const handleTogglePerk = (perk: string) => {
    const current = requestedPerks
      ? requestedPerks.split(", ").filter(Boolean)
      : [];
    const exists = current.includes(perk);
    const updated = exists
      ? current.filter((p) => p !== perk)
      : [...current, perk];
    setRequestedPerks(updated.join(", "));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerDesc.trim()) {
      toast.error("Please describe what your business offers");
      return;
    }
    setLoading(true);
    try {
      await submitDeal({
        data: {
          applicant_name: applicantName,
          business_name: businessName,
          phone,
          email,
          offer_desc: offerDesc,
          estimated_value_rs: typeof estValue === "number" ? estValue : 0,
          frequency,
          requested_perks: requestedPerks || "Blaze membership",
          userId: user?.id || null,
        },
      });

      // Track CRM external tracking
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
              formId: "barter-proposal",
              formData: {
                first_name: applicantName,
                email,
                phone,
                organization: businessName,
              },
              formLabels: {
                first_name: "Full Name",
                email: "Email",
                phone: "Phone / WhatsApp",
                organization: "Business Name",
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
                formName: "Barter Deal Proposal",
                estimated_value_rs: estValue,
                frequency,
                requested_perks: requestedPerks,
              },
            }),
          );
          return fd;
        })(),
      }).catch(() => {});

      setSubmitted(true);
      toast.success(
        "Barter proposal submitted! Our team will review within 2 working days.",
      );
      onSuccess?.();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit proposal",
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
              Proposal Received
            </DialogTitle>
            <DialogDescription className="text-zinc-400 max-w-sm mx-auto">
              Thank you! We love trading value with local businesses. We will
              review your proposal and get in touch within 2 working days.
            </DialogDescription>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 mt-4"
              onClick={handleClose}
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1">
                <Handshake className="w-3.5 h-3.5" /> Barter Partner Proposal
              </div>
              <DialogTitle className="text-xl font-bold text-white">
                Propose a Barter Deal
              </DialogTitle>
              <DialogDescription className="text-zinc-400 text-sm">
                No cash needed. Offer your products or services, we agree on a
                fair value, and turn confirmed deliveries into Heapspark credit.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">
                    Your Full Name
                  </Label>
                  <Input
                    required
                    placeholder="Jane Doe"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">Business Name</Label>
                  <Input
                    required
                    placeholder="Studio Prints Ltd"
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
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-zinc-300 text-xs">
                  What does your business offer?
                </Label>
                <Textarea
                  required
                  placeholder="e.g. Professional photography sessions, 50 acrylic QR review stands per month, catering vouchers..."
                  rows={2}
                  value={offerDesc}
                  onChange={(e) => setOfferDesc(e.target.value)}
                  className="bg-zinc-900 border-zinc-800 text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">
                    Estimated Value (Rs)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="e.g. 3000"
                    value={estValue}
                    onChange={(e) =>
                      setEstValue(e.target.value ? Number(e.target.value) : "")
                    }
                    className="bg-zinc-900 border-zinc-800 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-zinc-300 text-xs">How often?</Label>
                  <Select
                    value={frequency}
                    onValueChange={(
                      val: "monthly" | "one_time" | "quarterly",
                    ) => setFrequency(val)}
                  >
                    <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white">
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                      <SelectItem value="monthly">
                        Every month (recurring)
                      </SelectItem>
                      <SelectItem value="quarterly">Every 3 months</SelectItem>
                      <SelectItem value="one_time">One time deal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300 text-xs">
                  What do you want in return from Heapspark?
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {perksList.map((perk) => {
                    const active = requestedPerks.includes(perk);
                    return (
                      <button
                        type="button"
                        key={perk}
                        onClick={() => handleTogglePerk(perk)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                          active
                            ? "bg-orange-500/20 border-orange-500 text-orange-400 font-medium"
                            : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {perk}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold h-11"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                      Submitting...
                    </>
                  ) : (
                    "Submit Barter Proposal"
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
