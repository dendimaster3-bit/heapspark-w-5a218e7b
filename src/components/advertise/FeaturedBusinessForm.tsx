import { useState } from "react";
import { Send, Lock, LogIn, UserPlus } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CATEGORIES } from "@/data/directory";
import { submitCrmForm } from "@/lib/crm";
import { submitForm } from "@/lib/form-submissions.functions";
import { fireConfetti as confetti } from "@/lib/confetti";
import { createAdBooking } from "@/lib/phase2b.functions";
import { useServerFn } from "@tanstack/react-start";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";

export function FeaturedBusinessForm() {
  const createFn = useServerFn(createAdBooking);
  const submitFormFn = useServerFn(submitForm);
  const { user, loading: authLoading } = useAuthSession();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    email: "",
    phone: "",
    category: "",
    website: "",
    pitch: "",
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
      const categoryName =
        CATEGORIES.find((c) => c.slug === form.category)?.name || form.category;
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
              category: categoryName,
              website: form.website,
              pitch: form.pitch,
              product: "featured_business",
            },
            honeypot: "",
          },
        });
      } catch {
        /* silent */
      }
      await submitCrmForm("Featured business", [
        { key: "first_name", label: "Contact Person", value: form.contactName },
        { key: "email", label: "Email", value: form.email },
        { key: "phone", label: "Phone", value: form.phone },
        {
          key: "contact.business_name",
          label: "Business Name",
          value: form.businessName,
        },
        {
          key: "contact.business_category",
          label: "Category",
          value: categoryName,
        },
        {
          key: "contact.website_social_link",
          label: "Website",
          value: form.website,
        },
        {
          key: "contact.featured_pitch",
          label: "Featured Pitch",
          value: form.pitch,
        },
      ]);

      // Create the ad booking + payment row
      const res = await createFn({
        data: {
          product_slug: "featured_business",
          category_slug: form.category || undefined,
          creative: {
            business_name: form.businessName,
            tagline: form.pitch || form.businessName,
            destination_url: form.website || undefined,
            badge: form.businessName?.[0] ?? undefined,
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
        const FEATURED_PRICE_ID = "6af21babc28d7aed1ed728e1";
        localStorage.setItem(
          "vibe.checkout.selection.v1",
          JSON.stringify({
            items: [{ priceId: FEATURED_PRICE_ID, quantity: 1 }],
          }),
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
        toast.success("Featured spot reserved — redirecting to payment.");
        setTimeout(() => {
          window.location.href = "/checkout";
        }, 800);
      } else {
        toast.success("Application received — we'll be in touch.");
      }

      setForm({
        businessName: "",
        contactName: "",
        email: "",
        phone: "",
        category: "",
        website: "",
        pitch: "",
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit application.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Card className="border-amber-500/30 shadow-lg">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-xl">Apply for Featured Business</h3>
            <Badge
              variant="outline"
              className="border-amber-500 text-amber-600 dark:text-amber-400"
            >
              Rs 500/mo
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-6">
            Submit your business for prime featured placement on the Heapspark
            homepage (6 spots total).
          </p>

          {!user && !authLoading ? (
            <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-6 text-center my-4 space-y-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <p className="text-sm text-muted-foreground">
                Please sign in or create an account to apply for a featured
                spot.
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
                <Label htmlFor="ft-businessName">Business Name *</Label>
                <Input
                  id="ft-businessName"
                  required
                  value={form.businessName}
                  onChange={(e) =>
                    setForm({ ...form, businessName: e.target.value })
                  }
                  placeholder="e.g. Zen Retreat Mauritius"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ft-contactName">Contact Person *</Label>
                  <Input
                    id="ft-contactName"
                    required
                    value={form.contactName}
                    onChange={(e) =>
                      setForm({ ...form, contactName: e.target.value })
                    }
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="ft-phone">Mobile / WhatsApp *</Label>
                  <Input
                    id="ft-phone"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+230 5..."
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ft-email">Email Address *</Label>
                  <Input
                    id="ft-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="hello@business.mu"
                  />
                </div>
                <div>
                  <Label htmlFor="ft-category">Category *</Label>
                  <Select
                    value={form.category}
                    onValueChange={(val) => setForm({ ...form, category: val })}
                  >
                    <SelectTrigger id="ft-category">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.slug} value={cat.slug}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="ft-website">Website or Facebook Page</Label>
                <Input
                  id="ft-website"
                  value={form.website}
                  onChange={(e) =>
                    setForm({ ...form, website: e.target.value })
                  }
                  placeholder="https://..."
                />
              </div>

              <div>
                <Label htmlFor="ft-pitch">
                  Why should your business be featured?
                </Label>
                <Textarea
                  id="ft-pitch"
                  rows={3}
                  value={form.pitch}
                  onChange={(e) => setForm({ ...form, pitch: e.target.value })}
                  placeholder="Special offer, upcoming events, or your unique selling point..."
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full font-semibold"
              >
                <Send className="w-4 h-4 mr-2" />
                {submitting ? "Submitting..." : "Apply for Homepage Spotlight"}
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
