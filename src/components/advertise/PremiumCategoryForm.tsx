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

export function PremiumCategoryForm() {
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
    selectedCategory: "",
    tagline: "",
    targetUrl: "",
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
        CATEGORIES.find((c) => c.slug === form.selectedCategory)?.name ||
        form.selectedCategory;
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
              tagline: form.tagline,
              destination_url: form.targetUrl,
              product: "premium_category_spot",
            },
            honeypot: "",
          },
        });
      } catch {
        /* silent */
      }
      await submitCrmForm("Premium category spot", [
        { key: "first_name", label: "Contact Person", value: form.contactName },
        { key: "email", label: "Email", value: form.email },
        { key: "phone", label: "Phone", value: form.phone },
        {
          key: "contact.business_name",
          label: "Business Name",
          value: form.businessName,
        },
        {
          key: "contact.selected_category",
          label: "Selected Category",
          value: categoryName,
        },
        {
          key: "contact.banner_tagline",
          label: "Banner Tagline",
          value: form.tagline,
        },
        {
          key: "contact.destination_url",
          label: "Destination URL",
          value: form.targetUrl,
        },
      ]);

      const res = await createFn({
        data: {
          product_slug: "premium_category_spot",
          category_slug: form.selectedCategory || undefined,
          creative: {
            business_name: form.businessName,
            tagline: form.tagline,
            destination_url: form.targetUrl || undefined,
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
        const CATEGORY_PRICE_ID = "6af21bab69cfa649047705cf";
        localStorage.setItem(
          "vibe.checkout.selection.v1",
          JSON.stringify({
            items: [{ priceId: CATEGORY_PRICE_ID, quantity: 1 }],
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
        toast.success("Category spot reserved — redirecting to payment.");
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
        selectedCategory: "",
        tagline: "",
        targetUrl: "",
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
      <Card className="border-purple-500/30 shadow-lg">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-xl">Claim Premium Category Spot</h3>
            <Badge
              variant="outline"
              className="border-purple-500 text-purple-400"
            >
              Rs 500/mo
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-6">
            Strictly 1 business per category. Appears between Contact and
            Opening Hours in every profile of that category.
          </p>

          {!user && !authLoading ? (
            <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-6 text-center my-4 space-y-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <p className="text-sm text-muted-foreground">
                Please sign in or create an account to reserve a category spot.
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
                <Label htmlFor="cs-category">Select Category *</Label>
                <Select
                  value={form.selectedCategory}
                  onValueChange={(val) =>
                    setForm({ ...form, selectedCategory: val })
                  }
                >
                  <SelectTrigger id="cs-category">
                    <SelectValue placeholder="Choose category to sponsor" />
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

              <div>
                <Label htmlFor="cs-businessName">Business Name *</Label>
                <Input
                  id="cs-businessName"
                  required
                  value={form.businessName}
                  onChange={(e) =>
                    setForm({ ...form, businessName: e.target.value })
                  }
                  placeholder="e.g. Island Wave Excursions"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cs-contactName">Contact Person *</Label>
                  <Input
                    id="cs-contactName"
                    required
                    value={form.contactName}
                    onChange={(e) =>
                      setForm({ ...form, contactName: e.target.value })
                    }
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="cs-phone">Mobile / WhatsApp *</Label>
                  <Input
                    id="cs-phone"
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
                  <Label htmlFor="cs-email">Email Address *</Label>
                  <Input
                    id="cs-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="contact@business.mu"
                  />
                </div>
                <div>
                  <Label htmlFor="cs-targetUrl">Destination URL *</Label>
                  <Input
                    id="cs-targetUrl"
                    required
                    value={form.targetUrl}
                    onChange={(e) =>
                      setForm({ ...form, targetUrl: e.target.value })
                    }
                    placeholder="https://... or Heapspark profile"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="cs-tagline">
                  Banner Short Tagline (10-15 words) *
                </Label>
                <Textarea
                  id="cs-tagline"
                  required
                  rows={2}
                  value={form.tagline}
                  onChange={(e) =>
                    setForm({ ...form, tagline: e.target.value })
                  }
                  placeholder="e.g. Full-day catamaran cruises and dolphin swims from Tamarin bay"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full font-semibold"
              >
                <Send className="w-4 h-4 mr-2" />
                {submitting ? "Submitting..." : "Reserve Category Exclusivity"}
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
