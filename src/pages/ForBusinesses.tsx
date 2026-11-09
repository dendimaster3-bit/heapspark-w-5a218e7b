import { useState, useEffect } from "react";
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SEOHead } from "@/components/SEOHead";
import MembershipPlanPicker from "@/components/MembershipPlanPicker";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "@/lib/router-compat";
import {
  CATEGORIES,
  DISTRICTS,
  localityName,
  isFoundingAvailable,
  foundingSlotsLeft,
} from "@/data/directory";
import { BUSINESS_FAQS, PLAN_PRICE_IDS } from "@/data/business-membership";
import {
  PricingSection,
  BenefitsSection,
  HowItWorksSection,
} from "@/components/advertise/ForBusinessesSections";
import { ArrowRight, Upload, X } from "lucide-react";

const ForBusinesses = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locality, setLocality] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [plan, setPlan] = useState("");
  const [workPhotos, setWorkPhotos] = useState<string[]>([]);
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) setReferralCode(ref);
  }, []);

  const foundingAvailable = isFoundingAvailable();
  const slotsLeft = foundingSlotsLeft();
  const activeDistrict = DISTRICTS.find((d) => d.slug === district);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setIsSubmitting(true);

    const [firstName, ...lastNameParts] = (
      fd.get("contactName") as string
    ).split(" ");
    const payload = {
      type: "external_form_submission",
      timestamp: Date.now(),
      formId: "List Your Business Form",
      formData: {
        first_name: firstName,
        last_name: lastNameParts.join(" "),
        email: fd.get("email"),
        phone: fd.get("phone"),
        "contact.business_name": fd.get("businessName"),
        "contact.business_category": fd.get("category"),
        "contact.business_district": district,
        "contact.business_locality": locality,
        "contact.business_address": fd.get("address"),
        "contact.business_whatsapp": fd.get("whatsapp"),
        "contact.business_website": fd.get("website"),
        "contact.google_review_link": fd.get("googleReviewLink"),
        "contact.business_description": fd.get("description"),
        "contact.membership_plan": fd.get("plan"),
        "contact.business_hours": fd.get("hours"),
        "contact.social_links": fd.get("social"),
        "contact.work_photos_count": workPhotos.length,
        uw1nDrZFl7DBLa6F7N2O: fd.get("referralCode"),
      },
      formLabels: {
        first_name: "First Name",
        last_name: "Last Name",
        email: "Email",
        phone: "Phone",
        "contact.work_photos_count": "Work Photos Count",
        "contact.business_name": "Business Name",
        "contact.business_category": "Business Category",
        "contact.business_district": "District",
        "contact.business_locality": "Locality",
        "contact.business_address": "Address",
        "contact.business_whatsapp": "WhatsApp",
        "contact.business_website": "Website",
        "contact.google_review_link": "Google Review Link",
        "contact.business_description": "Business Description",
        "contact.membership_plan": "Membership Plan",
        "contact.business_hours": "Opening Hours",
        "contact.social_links": "Social Links",
        uw1nDrZFl7DBLa6F7N2O: "Referral Code",
      },
      url: window.location.href,
      title: document.title,
      path: window.location.pathname,
      userAgent: navigator.userAgent,
      trackingId: "tk_8c8f9505b2944319a89470a405aa6881",
      locationId: "VuHTGB1ozodtAaoz3WwF",
      sessionId: crypto.randomUUID(),
      properties: {
        deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent)
          ? "mobile"
          : "desktop",
      },
    };

    const priceId = PLAN_PRICE_IDS[plan];
    if (!priceId) {
      toast({
        title: "Choose a plan",
        description: "Please select a membership plan to continue.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      await fetch(
        "https://backend.leadconnectorhq.com/external-tracking/events",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            version: "2021-07-28",
          },
          body: JSON.stringify(payload),
        },
      );
      try {
        localStorage.setItem(
          "vibe.checkout.selection.v1",
          JSON.stringify({ items: [{ priceId, quantity: 1 }] }),
        );
        localStorage.setItem(
          "vibe.checkout.contact_prefill.v1",
          JSON.stringify({
            fullName: (fd.get("contactName") as string)?.trim() || "",
            email: (fd.get("email") as string)?.trim() || "",
            phone: (fd.get("phone") as string)?.trim() || "",
            address: (fd.get("address") as string)?.trim() || "",
            city: locality || district || "",
            country: "MU",
          }),
        );
      } catch {
        // Ignore storage failures — checkout reads what it can.
      }
      toast({
        title: "Application received!",
        description: "Complete your payment to activate your membership.",
      });
      form.reset();
      setDistrict("");
      setLocality("");
      setCategory("");
      setPlan("");
      navigate("/checkout");
    } catch {
      toast({
        title: "Error",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container py-12">
      <SEOHead
        title="List Your Business on Heapspark Mauritius"
        description="Join the Heapspark local business directory and give customers an easier way to discover, contact and review your business. NFC/QR Review Stand included with membership."
        canonical="/for-businesses"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Heapspark Business Membership",
          provider: { "@type": "Organization", name: "Heapspark" },
          areaServed: { "@type": "Country", name: "Mauritius" },
        }}
      />

      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Get Your Business Discovered Across Mauritius
        </h1>
        <p className="text-lg text-muted-foreground">
          Join the Heapspark local business directory and give customers an
          easier way to discover, contact and review your business.
        </p>
      </div>

      <PricingSection
        foundingAvailable={foundingAvailable}
        slotsLeft={slotsLeft}
      />
      <BenefitsSection />
      <HowItWorksSection />

      {/* Signup Form */}
      <section id="signup" className="max-w-3xl mx-auto mb-16 scroll-mt-20">
        <Card>
          <CardContent className="p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-2">List Your Business</h2>
            <p className="text-muted-foreground mb-6">
              Fill in your business details, choose your membership plan, then
              complete payment to activate your directory listing. Our team will
              prepare your NFC/QR Review Stand.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactName">Your Name *</Label>
                  <Input id="contactName" name="contactName" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input id="businessName" name="businessName" required />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="+230 5555 5555"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp Number</Label>
                  <Input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    placeholder="+230 5555 5555"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" name="website" placeholder="https://" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.slug} value={c.slug}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <MembershipPlanPicker value={plan} onChange={setPlan} />

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>District *</Label>
                  <Select
                    value={district}
                    onValueChange={(v) => {
                      setDistrict(v);
                      setLocality("");
                    }}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose district" />
                    </SelectTrigger>
                    <SelectContent>
                      {DISTRICTS.map((d) => (
                        <SelectItem key={d.slug} value={d.slug}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Locality *</Label>
                  <Select
                    value={locality}
                    onValueChange={setLocality}
                    required
                    disabled={!activeDistrict}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose locality" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeDistrict?.localities.map((l) => (
                        <SelectItem key={l} value={l}>
                          {localityName(activeDistrict.slug, l)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="googleReviewLink">Google Review Link</Label>
                <Input
                  id="googleReviewLink"
                  name="googleReviewLink"
                  placeholder="https://g.page/r/your-business/review"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Business Description</Label>
                <Textarea id="description" name="description" rows={3} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hours">Opening Hours</Label>
                  <Input
                    id="hours"
                    name="hours"
                    placeholder="Mon-Fri 9-17, Sat 9-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="social">Social Links</Label>
                  <Input
                    id="social"
                    name="social"
                    placeholder="Facebook / Instagram URLs"
                  />
                </div>
              </div>

              {/* Upload Photos of Work */}
              <div className="space-y-2 border rounded-xl p-4 bg-muted/20">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-semibold">
                      Photos of Your Work / Products
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Upload pictures of your client work, store, dishes, or
                      products to showcase on your profile.
                    </p>
                  </div>
                  {workPhotos.length > 0 && (
                    <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                      {workPhotos.length} selected
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <label
                    htmlFor="work-photos-upload"
                    className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border rounded-lg bg-card hover:bg-muted text-xs font-medium transition-colors"
                  >
                    <Upload className="w-4 h-4 text-primary" />
                    Add Photos
                  </label>
                  <input
                    id="work-photos-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach((file) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          if (typeof reader.result === "string") {
                            setWorkPhotos((prev) => [
                              ...prev,
                              reader.result as string,
                            ]);
                          }
                        };
                        reader.readAsDataURL(file);
                      });
                    }}
                  />
                  <span className="text-xs text-muted-foreground">
                    PNG, JPG up to 10MB each
                  </span>
                </div>

                {workPhotos.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-2">
                    {workPhotos.map((photo, i) => (
                      <div
                        key={i}
                        className="relative aspect-square rounded-lg overflow-hidden border bg-muted group"
                      >
                        <img
                          src={photo}
                          alt={`Upload ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setWorkPhotos((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 hover:bg-black"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="referralCode">Referral Code (Optional)</Label>
                <Input
                  id="referralCode"
                  name="referralCode"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="Enter a referral code if you have one"
                />
                <p className="text-xs text-muted-foreground">
                  Referred by a friend? Enter their code to unlock a special
                  welcome bonus.
                </p>
              </div>

              <input type="hidden" name="category" value={category} />
              <input type="hidden" name="plan" value={plan} />
              <input type="hidden" name="district" value={district} />
              <input type="hidden" name="locality" value={locality} />

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit & Pay"}{" "}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Submit your details, then complete payment to activate your
                membership and listing.
              </p>
            </form>
          </CardContent>
        </Card>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-8">FAQs</h2>
        <Accordion type="single" collapsible className="space-y-3">
          {BUSINESS_FAQS.map((f, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="bg-card border rounded-lg px-6"
            >
              <AccordionTrigger className="text-left font-semibold py-4 hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-4">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
};

export default ForBusinesses;
