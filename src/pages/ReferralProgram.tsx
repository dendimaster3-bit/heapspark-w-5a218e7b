import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { fireConfetti as confetti } from "@/lib/confetti";
import {
  Users,
  Gift,
  ArrowRight,
  Share2,
  Copy,
  Check,
  Ticket,
} from "lucide-react";
import {
  ensureReferralCode,
  getReferralConfig,
} from "@/lib/referral.functions";

const LOCATION_ID = "0EcSh6i97ofu8mXauM0m";
const TRACKING_ID = "tk_74661a21fec14063896988428f01f042";
const PROJECT_ID = "1794246272879492560";
const REFERRAL_CODE_FIELD_ID = "uw1nDrZFl7DBLa6F7N2O";

function getTrackingSessionId(): string {
  try {
    const sid = document.cookie.match(
      /(?:^|;\s*)__vibe_sid=([0-9a-f-]{36})(?:;|$)/,
    )?.[1];
    if (sid) return sid;
  } catch {}
  return crypto.randomUUID();
}

export default function ReferralProgram() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
  });

  const siteOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://heapspark.com";
  const referralLink = `${siteOrigin}/r/${referralCode}`;
  const ensureCode = useServerFn(ensureReferralCode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Create referral code via backend (creates account if needed)
      let code = "";
      try {
        const result = await ensureCode({
          data: {
            full_name: formData.name,
            email: formData.email,
            phone: formData.phone,
          },
        });
        code = result.code;
      } catch {
        // Fallback to client-side generation if not signed in
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let suffix = "";
        for (let i = 0; i < 6; i++)
          suffix += chars[Math.floor(Math.random() * chars.length)];
        code = `HS-${suffix}`;
      }
      const trackingPayload = {
        type: "external_form_submission",
        timestamp: Date.now(),
        formId: "referral-form",
        formData: {
          first_name: formData.name,
          email: formData.email,
          phone: formData.phone,
          organization: formData.businessName,
          [REFERRAL_CODE_FIELD_ID]: code,
        },
        formLabels: {
          first_name: "Name",
          email: "Email",
          phone: "Phone",
          organization: "Business Name",
          [REFERRAL_CODE_FIELD_ID]: "Referral Code",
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
          formName: "Referral Form",
        },
      };

      await fetch(
        "https://backend.leadconnectorhq.com/external-tracking/events",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            version: "2021-07-28",
          },
          body: JSON.stringify(trackingPayload),
        },
      ).catch(() => {});

      setReferralCode(code);
      setSubmitted(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#f97316", "#ffffff", "#000000"],
      });
      toast.success("Your referral code is ready!");
      setFormData({ name: "", email: "", phone: "", businessName: "" });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopiedCode(true);
      toast.success("Referral code copied!");
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error("Couldn't copy — please copy it manually.");
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      toast.success("Referral link copied!");
    } catch {
      toast.error("Couldn't copy — please copy it manually.");
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setReferralCode("");
    setCopiedCode(false);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead
        title="Referral Program | Heapspark"
        description="Join the Heapspark Referral Program, get your unique referral code, and earn rewards for every local business you refer in Mauritius."
        canonical="/referral-program"
      />

      <section className="py-24 bg-gradient-to-b from-primary/10 to-background text-center">
        <div className="container px-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary mb-6">
            <Gift className="h-3 w-3 mr-2" /> Referral Program
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
            Refer a Business, <span className="text-primary">Earn Rewards</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Fill in your details to get your unique referral code. Share it with
            other local businesses in Mauritius and get rewarded for every
            successful referral.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container px-4 max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-card border rounded-2xl p-6 text-center shadow-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Ticket className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">1. Get Your Code</h3>
              <p className="text-muted-foreground text-sm">
                Fill in the form below and we'll generate your unique referral
                code instantly.
              </p>
            </div>
            <div className="bg-card border rounded-2xl p-6 text-center shadow-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Share2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">2. Share It</h3>
              <p className="text-muted-foreground text-sm">
                Send your code or referral link to businesses you'd recommend
                Heapspark to.
              </p>
            </div>
            <div className="bg-card border rounded-2xl p-6 text-center shadow-xs">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Gift className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">3. Get Rewarded</h3>
              <p className="text-muted-foreground text-sm">
                Earn Rs 100 every month for each business you bring to Spark,
                and Rs 500 a month for each Blaze member, for as long as they
                stay. Paid by bank transfer or as Heapspark credit.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="max-w-xl mx-auto bg-card border rounded-2xl p-8 shadow-xs text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Ticket className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold mb-2">
                You're in! Here's your referral code
              </h2>
              <p className="text-muted-foreground mb-6">
                Save this code — share it with the businesses you refer, or send
                them your referral link.
              </p>

              <div className="flex items-center justify-between gap-3 border-2 border-dashed border-primary/40 rounded-xl bg-primary/5 px-4 py-3 mb-3">
                <code className="text-2xl font-extrabold tracking-widest text-primary">
                  {referralCode}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={copyCode}
                >
                  {copiedCode ? (
                    <Check className="h-4 w-4 mr-1" />
                  ) : (
                    <Copy className="h-4 w-4 mr-1" />
                  )}
                  {copiedCode ? "Copied" : "Copy"}
                </Button>
              </div>

              <div className="flex items-center justify-between gap-3 border rounded-xl px-4 py-3 mb-6">
                <span className="text-sm text-muted-foreground truncate text-left">
                  {referralLink}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={copyLink}
                >
                  <Share2 className="h-4 w-4 mr-1" /> Copy link
                </Button>
              </div>

              <div className="text-left bg-muted/30 rounded-xl p-4 mb-6">
                <p className="text-sm font-semibold mb-2">
                  How to use your code
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-4">
                  <li>Share your code or link with a local business.</li>
                  <li>
                    They enter it when listing their business on Heapspark.
                  </li>
                  <li>You earn rewards for every successful referral.</li>
                </ul>
              </div>

              <Button type="button" variant="outline" onClick={resetForm}>
                Generate another code
              </Button>
            </div>
          ) : (
            <div className="max-w-xl mx-auto bg-card border rounded-2xl p-8 shadow-xs">
              <h2 className="text-2xl font-bold mb-6 text-center">
                Get Your Referral Code
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="john@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Mobile/WhatsApp Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="+230 XXXX XXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessName">
                    Your Business Name{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) =>
                      setFormData({ ...formData, businessName: e.target.value })
                    }
                    placeholder="My Awesome Business"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 font-bold text-lg mt-4"
                  disabled={loading}
                >
                  {loading ? "Generating..." : "Get My Referral Code"}{" "}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
