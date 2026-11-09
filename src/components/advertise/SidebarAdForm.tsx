import { useState } from "react";
import { Send } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { submitCrmForm } from "@/lib/crm";
import { fireConfetti as confetti } from "@/lib/confetti";

export function SidebarAdForm() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    email: "",
    phone: "",
    websiteOrSocial: "",
    preferredSide: "any",
    tagline: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitCrmForm("Main ad spot", [
        { key: "first_name", label: "Contact Person", value: form.contactName },
        { key: "email", label: "Email", value: form.email },
        { key: "phone", label: "Phone", value: form.phone },
        {
          key: "contact.business_name",
          label: "Business Name",
          value: form.businessName,
        },
        {
          key: "contact.website_social_link",
          label: "Website or Social Link",
          value: form.websiteOrSocial,
        },
        {
          key: "contact.preferred_side",
          label: "Preferred Side",
          value: form.preferredSide,
        },
        { key: "contact.ad_tagline", label: "Tagline", value: form.tagline },
        {
          key: "contact.additional_notes",
          label: "Additional Notes",
          value: form.message,
        },
      ]);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch {}
      toast({
        title: "Application Received!",
        description:
          "Thank you! Our advertising team will contact you on WhatsApp / Phone within 24 hours to confirm your side ad spot.",
      });
      setForm({
        businessName: "",
        contactName: "",
        email: "",
        phone: "",
        websiteOrSocial: "",
        preferredSide: "any",
        tagline: "",
        message: "",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-primary/30 shadow-lg">
      <CardContent className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-xl">Apply for Main Ad Spot</h3>
          <Badge variant="outline" className="border-primary text-primary">
            Rs 1,000/mo
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mb-6">
          Fill in your details below. Once approved, your ad spot will be
          activated across all Heapspark desktop sidebars.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="sb-businessName">Business Name *</Label>
            <Input
              id="sb-businessName"
              required
              value={form.businessName}
              onChange={(e) =>
                setForm({ ...form, businessName: e.target.value })
              }
              placeholder="e.g. Bella Pasta Restaurant"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sb-contactName">Contact Person *</Label>
              <Input
                id="sb-contactName"
                required
                value={form.contactName}
                onChange={(e) =>
                  setForm({ ...form, contactName: e.target.value })
                }
                placeholder="Your full name"
              />
            </div>
            <div>
              <Label htmlFor="sb-phone">Mobile / WhatsApp *</Label>
              <Input
                id="sb-phone"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+230 5..."
              />
            </div>
          </div>

          <div>
            <Label htmlFor="sb-email">Email Address *</Label>
            <Input
              id="sb-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@company.mu"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sb-website">Website or Social Link</Label>
              <Input
                id="sb-website"
                value={form.websiteOrSocial}
                onChange={(e) =>
                  setForm({ ...form, websiteOrSocial: e.target.value })
                }
                placeholder="https://... or @instagram"
              />
            </div>
            <div>
              <Label htmlFor="sb-side">Preferred Rail</Label>
              <Select
                value={form.preferredSide}
                onValueChange={(val) =>
                  setForm({ ...form, preferredSide: val })
                }
              >
                <SelectTrigger id="sb-side">
                  <SelectValue placeholder="Select side" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Available Side</SelectItem>
                  <SelectItem value="left">Left Rail (5 spots)</SelectItem>
                  <SelectItem value="right">Right Rail (5 spots)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="sb-tagline">
              Tagline / One-liner (max 70 chars) *
            </Label>
            <Input
              id="sb-tagline"
              required
              maxLength={70}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Delicious homemade woodfired pizza in Grand Baie"
            />
          </div>

          <div>
            <Label htmlFor="sb-message">Additional Notes (Optional)</Label>
            <Textarea
              id="sb-message"
              rows={2}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Preferred branding color or special launch date..."
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full font-semibold"
          >
            <Send className="w-4 h-4 mr-2" />
            {submitting ? "Submitting..." : "Reserve Main Ad Spot"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
