import { useState } from "react";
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
import { toast } from "sonner";
import { fireConfetti as confetti } from "@/lib/confetti";
import { submitCrmForm } from "@/lib/crm";
import { CheckCircle2, ArrowRight, Lock } from "lucide-react";
import { CATEGORIES, BUSINESSES } from "@/data/directory";

// Categories already claimed by an existing Founding Partner are locked
// so only one business per category can become a Founding Partner.
const takenCategories = new Set(
  BUSINESSES.filter((b) => b.foundingPartnerCategory).map(
    (b) => b.foundingPartnerCategory,
  ),
);

const availableCategories = CATEGORIES.filter(
  (c) => !takenCategories.has(c.slug),
);

export function FoundingPartnerForm() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    businessName: "",
    category: "",
    phone: "",
    email: "",
    website: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const categoryLabel =
        CATEGORIES.find((c) => c.slug === form.category)?.name || form.category;
      await submitCrmForm("Founding Partner Form", [
        { key: "first_name", label: "Full Name", value: form.name },
        {
          key: "company_name",
          label: "Business Name",
          value: form.businessName,
        },
        {
          key: "contact.business_category",
          label: "Business Category",
          value: categoryLabel,
        },
        { key: "phone", label: "Phone Number", value: form.phone },
        { key: "email", label: "Email", value: form.email },
        {
          key: "contact.website_social",
          label: "Website / Social Media",
          value: form.website,
        },
        { key: "calendar_notes", label: "Message", value: form.message },
      ]);

      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#f97316", "#ffffff", "#000000"],
      });
      setSubmitted(true);
      setForm({
        name: "",
        businessName: "",
        category: "",
        phone: "",
        email: "",
        website: "",
        message: "",
      });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-card border rounded-3xl p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold mb-3">Thank you.</h3>
        <p className="text-muted-foreground mb-6">
          Your Founding Partner application has been received. Our team will
          contact you shortly.
        </p>
        <Button variant="outline" onClick={() => setSubmitted(false)}>
          Submit another application
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card border rounded-3xl p-6 md:p-8 space-y-5"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fp-name">Full Name</Label>
          <Input
            id="fp-name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fp-business">Business Name</Label>
          <Input
            id="fp-business"
            required
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
          />
        </div>
      </div>

      {/* Business Category — dropdown, one business per category */}
      <div className="space-y-2">
        <Label htmlFor="fp-category">Business Category</Label>
        <Select
          value={form.category}
          onValueChange={(v) => setForm({ ...form, category: v })}
          required
        >
          <SelectTrigger id="fp-category" className="h-12 w-full">
            <SelectValue placeholder="Select your business category" />
          </SelectTrigger>
          <SelectContent>
            {availableCategories.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {takenCategories.size > 0 && (
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Lock className="w-3 h-3" />
            Categories already taken by a Founding Partner are hidden. Only one
            business per category.
          </p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fp-phone">Phone Number</Label>
          <Input
            id="fp-phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fp-email">Email</Label>
          <Input
            id="fp-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="fp-website">Website / Social Media</Label>
        <Input
          id="fp-website"
          placeholder="https://"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="fp-message">Message</Label>
        <Textarea
          id="fp-message"
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="w-full h-14 text-base font-bold"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Apply to Become a Founding Partner"}
        {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
      </Button>
    </form>
  );
}
