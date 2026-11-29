import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, MapPin, Phone } from "lucide-react";
import { fireConfetti as confetti } from "@/lib/confetti";
import { useServerFn } from "@tanstack/react-start";
import { submitFormGuest } from "@/lib/form-submissions.functions";
import { submitCrmForm } from "@/lib/crm";

import { SEOHead } from "@/components/SEOHead";

const Contact = () => {
  const submitGuest = useServerFn(submitFormGuest);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const firstName = String(formData.get("firstName") ?? "");
    const lastName = String(formData.get("lastName") ?? "");
    const email = String(formData.get("email") ?? "");
    const phone = String(formData.get("phone") ?? "");
    const message = String(formData.get("message") ?? "");

    setSubmitting(true);
    try {
      await submitGuest({
        data: {
          formType: "contact",
          businessId: null,
          data: {
            first_name: firstName,
            last_name: lastName,
            email,
            phone,
            message,
          },
          honeypot: "",
        },
      });
      try {
        await submitCrmForm("Contact Form", [
          { key: "first_name", label: "First Name", value: firstName },
          { key: "last_name", label: "Last Name", value: lastName },
          { key: "email", label: "Email", value: email },
          { key: "phone", label: "Phone", value: phone },
          { key: "contact.contact_message", label: "Message", value: message },
        ]);
      } catch {
        /* silent */
      }

      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      toast.success("Message sent — we'll be in touch soon!");
      form.reset();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send message.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-24">
      <SEOHead
        title="Contact Us"
        description="Get in touch with the Heapspark team. We're here to help you grow."
        canonical="/contact"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact Us",
          description:
            "Get in touch with the Heapspark team. We're here to help you grow.",
          url: "https://heapspark.com/contact",
        }}
      />
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl mb-6">
            Contact Us
          </h1>
          <p className="text-xl text-muted-foreground">
            Get in touch with the Heapspark team. We're here to help you grow.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="space-y-8 lg:col-span-1">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-lg">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Visit Us</h3>
                <p className="text-muted-foreground">
                  Heapspark Empire
                  <br />
                  Mauritius / Remote
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-lg">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Call Us</h3>
                <p className="text-muted-foreground">+230 5895 7813</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-lg">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Email Us</h3>
                <p className="text-muted-foreground">contact@heapspark.com</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-card p-8 rounded-2xl border shadow-xs">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" name="firstName" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" name="lastName" required />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" type="tel" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" name="message" rows={5} required />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
