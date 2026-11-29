import { useState } from "react";
import { Send, Lock, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { submitCrmForm } from "@/lib/crm";
import { submitForm } from "@/lib/form-submissions.functions";
import { fireConfetti as confetti } from "@/lib/confetti";
import { createServiceOrder } from "@/lib/phase2b.functions";
import { useServerFn } from "@tanstack/react-start";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";

export function AuditBusinessForm() {
  const createFn = useServerFn(createServiceOrder);
  const submitFormFn = useServerFn(submitForm);
  const { user, loading: authLoading } = useAuthSession();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    email: "",
    phone: "",
    hasWebsite: "yes",
    websiteUrl: "",
    hasGoogleProfile: "yes",
    googleProfileLink: "",
    hasSocialMedia: "yes",
    socialLinks: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthMode("signup");
      setAuthOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      // Record in unified form_submissions (admin Forms inbox)
      try {
        await submitFormFn({
          data: {
            formType: "advertise",
            businessId: null,
            data: {
              business_name: form.businessName,
              contact_name: form.contactName,
              email: form.email,
              phone: form.phone,
              has_website: form.hasWebsite,
              website_url: form.websiteUrl,
              has_google_profile: form.hasGoogleProfile,
              google_profile_link: form.googleProfileLink,
              has_social_media: form.hasSocialMedia,
              social_links: form.socialLinks,
              notes: form.notes,
              product: "audit",
            },
            honeypot: "",
          },
        });
      } catch {
        /* silent */
      }
      await submitCrmForm("Audit business", [
        { key: "first_name", label: "Contact Person", value: form.contactName },
        { key: "email", label: "Email", value: form.email },
        { key: "phone", label: "Phone", value: form.phone },
        {
          key: "contact.business_name",
          label: "Business Name",
          value: form.businessName,
        },
        {
          key: "contact.has_website",
          label: "Has Website",
          value: form.hasWebsite,
        },
        {
          key: "contact.website_url",
          label: "Website URL",
          value: form.websiteUrl,
        },
        {
          key: "contact.has_google_profile",
          label: "Has Google Profile",
          value: form.hasGoogleProfile,
        },
        {
          key: "contact.google_profile_link",
          label: "Google Profile Link",
          value: form.googleProfileLink,
        },
        {
          key: "contact.has_social_media",
          label: "Has Social Media",
          value: form.hasSocialMedia,
        },
        {
          key: "contact.social_links",
          label: "Social Links",
          value: form.socialLinks,
        },
        { key: "contact.audit_notes", label: "Audit Notes", value: form.notes },
      ]);

      const res = await createFn({
        data: {
          kind: "audit",
          plan_slug: "audit_business",
          contact_name: form.contactName,
          contact_email: form.email,
          contact_phone: form.phone,
          details: {
            business_name: form.businessName,
            has_website: form.hasWebsite,
            website_url: form.websiteUrl,
            has_google_profile: form.hasGoogleProfile,
            google_profile_link: form.googleProfileLink,
            has_social_media: form.hasSocialMedia,
            social_links: form.socialLinks,
            notes: form.notes,
          },
        },
      });

      if (res.paymentId && res.callbackToken) {
        localStorage.setItem(
          "vibe.pending_payment.v1",
          JSON.stringify({
            paymentId: res.paymentId,
            token: res.callbackToken,
          }),
        );
        const AUDIT_PRICE_ID = "6af21bab8eb3868097d040ef";
        localStorage.setItem(
          "vibe.checkout.selection.v1",
          JSON.stringify({ items: [{ priceId: AUDIT_PRICE_ID, quantity: 1 }] }),
        );
        localStorage.setItem(
          "vibe.checkout.contact_prefill.v1",
          JSON.stringify({
            fullName: form.contactName,
            email: form.email,
            phone: form.phone,
            country: "MU",
          }),
        );
        try {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        } catch {}
        toast.success("Audit requested — redirecting to payment.");
        setTimeout(() => {
          window.location.href = "/checkout";
        }, 800);
      } else {
        // Audit credit used (Blaze) — no payment needed.
        try {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        } catch {}
        toast.success(
          "Audit requested — your Blaze audit credit was applied. We'll be in touch.",
        );
      }

      setForm({
        businessName: "",
        contactName: "",
        email: "",
        phone: "",
        hasWebsite: "yes",
        websiteUrl: "",
        hasGoogleProfile: "yes",
        googleProfileLink: "",
        hasSocialMedia: "yes",
        socialLinks: "",
        notes: "",
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit audit request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Card className="border-blue-500/30 shadow-lg">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-xl">Request Digital Audit</h3>
            <Badge
              variant="outline"
              className="border-blue-500 text-blue-600 dark:text-blue-400"
            >
              Rs 500 one-time
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-6">
            Provide your business links below so our team can analyze your
            online presence and build your roadmap.
          </p>

          {!user && !authLoading ? (
            <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-6 text-center my-4 space-y-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <p className="text-sm text-muted-foreground">
                Please sign in or create an account to request an audit.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                <Button
                  type="button"
                  className="w-full sm:w-auto bg-primary text-primary-foreground font-semibold"
                  onClick={() => {
                    setAuthMode("signup");
                    setAuthOpen(true);
                  }}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign up
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    setAuthMode("signin");
                    setAuthOpen(true);
                  }}
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign in
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="ad-businessName">Business Name *</Label>
                <Input
                  id="ad-businessName"
                  required
                  value={form.businessName}
                  onChange={(e) =>
                    setForm({ ...form, businessName: e.target.value })
                  }
                  placeholder="e.g. Apex Auto Mechanics"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ad-contactName">Contact Person *</Label>
                  <Input
                    id="ad-contactName"
                    required
                    value={form.contactName}
                    onChange={(e) =>
                      setForm({ ...form, contactName: e.target.value })
                    }
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="ad-phone">Mobile / WhatsApp *</Label>
                  <Input
                    id="ad-phone"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+230 5..."
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="ad-email">Email Address *</Label>
                <Input
                  id="ad-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="audit@business.mu"
                />
              </div>

              {/* Question 1: Website */}
              <div className="space-y-2 p-3 rounded-xl bg-muted/40 border">
                <Label className="font-semibold text-xs uppercase tracking-wider">
                  Do you have a website? *
                </Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="hasWebsite"
                      value="yes"
                      checked={form.hasWebsite === "yes"}
                      onChange={(e) =>
                        setForm({ ...form, hasWebsite: e.target.value })
                      }
                      className="accent-primary"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="hasWebsite"
                      value="no"
                      checked={form.hasWebsite === "no"}
                      onChange={(e) =>
                        setForm({ ...form, hasWebsite: e.target.value })
                      }
                      className="accent-primary"
                    />
                    No
                  </label>
                </div>
                {form.hasWebsite === "yes" && (
                  <Input
                    value={form.websiteUrl}
                    onChange={(e) =>
                      setForm({ ...form, websiteUrl: e.target.value })
                    }
                    placeholder="https://yourwebsite.com"
                    className="mt-2 text-sm"
                  />
                )}
              </div>

              {/* Question 2: Google Business Profile */}
              <div className="space-y-2 p-3 rounded-xl bg-muted/40 border">
                <Label className="font-semibold text-xs uppercase tracking-wider">
                  Do you have a Google Business Profile? *
                </Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="hasGoogleProfile"
                      value="yes"
                      checked={form.hasGoogleProfile === "yes"}
                      onChange={(e) =>
                        setForm({ ...form, hasGoogleProfile: e.target.value })
                      }
                      className="accent-primary"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="hasGoogleProfile"
                      value="no"
                      checked={form.hasGoogleProfile === "no"}
                      onChange={(e) =>
                        setForm({ ...form, hasGoogleProfile: e.target.value })
                      }
                      className="accent-primary"
                    />
                    No
                  </label>
                </div>
                {form.hasGoogleProfile === "yes" && (
                  <Input
                    value={form.googleProfileLink}
                    onChange={(e) =>
                      setForm({ ...form, googleProfileLink: e.target.value })
                    }
                    placeholder="Google Maps link or Business name on Google"
                    className="mt-2 text-sm"
                  />
                )}
              </div>

              {/* Question 3: Social Media */}
              <div className="space-y-2 p-3 rounded-xl bg-muted/40 border">
                <Label className="font-semibold text-xs uppercase tracking-wider">
                  Do you have active Social Media pages? *
                </Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="hasSocialMedia"
                      value="yes"
                      checked={form.hasSocialMedia === "yes"}
                      onChange={(e) =>
                        setForm({ ...form, hasSocialMedia: e.target.value })
                      }
                      className="accent-primary"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="hasSocialMedia"
                      value="no"
                      checked={form.hasSocialMedia === "no"}
                      onChange={(e) =>
                        setForm({ ...form, hasSocialMedia: e.target.value })
                      }
                      className="accent-primary"
                    />
                    No
                  </label>
                </div>
                {form.hasSocialMedia === "yes" && (
                  <Input
                    value={form.socialLinks}
                    onChange={(e) =>
                      setForm({ ...form, socialLinks: e.target.value })
                    }
                    placeholder="Facebook page, Instagram handle, etc."
                    className="mt-2 text-sm"
                  />
                )}
              </div>

              <div>
                <Label htmlFor="ad-notes">
                  Specific goals or questions (Optional)
                </Label>
                <Textarea
                  id="ad-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Want to rank #1 on Google for auto repair in Plaines Wilhems..."
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full font-semibold"
              >
                <Send className="w-4 h-4 mr-2" />
                {submitting
                  ? "Submitting..."
                  : "Request Digital Audit (Rs 500)"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode={authMode}
      />
    </>
  );
}
