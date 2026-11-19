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
import MembershipPlanPicker, {
  parsePlanValue,
  PLAN_PRICE_IDS,
} from "@/components/MembershipPlanPicker";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { DISTRICTS, localityName, getDistrict } from "@/data/directory";
import { useCategories, useSettings } from "@/hooks/use-directory-data";
import {
  PricingSection,
  BenefitsSection,
  HowItWorksSection,
} from "@/components/advertise/ForBusinessesSections";
import { FourPlanCards } from "@/components/FourPlanCards";
import { PlanStatusBanner } from "@/components/PlanStatusBanner";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  LogIn,
  Sparkles,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { createBusiness } from "@/lib/businesses.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useForBusinessesPlan } from "@/hooks/use-for-businesses-plan";
import { supabase } from "@/integrations/supabase/client";
import { AuthDialog } from "@/components/auth/AuthDialog";

const TRACKING_ID = "tk_74661a21fec14063896988428f01f042";
const LOCATION_ID = "0EcSh6i97ofu8mXauM0m";
const PROJECT_ID = "1794246272879492560";

function getTrackingSessionId(): string {
  try {
    const sid = document.cookie.match(
      /(?:^|;\s*)__vibe_sid=([0-9a-f-]{36})(?:;|$)/,
    )?.[1];
    if (sid) return sid;
  } catch {}
  return crypto.randomUUID();
}

export default function ForBusinesses() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuthSession();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locality, setLocality] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [hardwareChoice, setHardwareChoice] = useState<
    "plate-orange" | "plate-black" | "stand"
  >("plate-orange");
  const [extraHardwareCount, setExtraHardwareCount] = useState(0);
  const [workPhotos, setWorkPhotos] = useState<File[]>([]);
  const [workPhotoPreviews, setWorkPhotoPreviews] = useState<string[]>([]);
  const [referralCode, setReferralCode] = useState("");

  const { plan, setPlan, choosePlan, setPlanFromUrl } =
    useForBusinessesPlan("spark-monthly");

  const { data: categoriesData } = useCategories();
  const { data: settings } = useSettings();

  const CATEGORIES = categoriesData ?? [];
  const activeDistrict = DISTRICTS.find((d) => d.slug === district);

  const createFn = useServerFn(createBusiness);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      setReferralCode(ref);
    } else {
      // Read the hs_ref cookie set by /r/CODE
      const match = document.cookie
        .split("; ")
        .find((c) => c.startsWith("hs_ref="));
      if (match) setReferralCode(decodeURIComponent(match.split("=")[1]));
    }
    const p = params.get("plan");
    if (p) setPlanFromUrl(p);
  }, [setPlanFromUrl]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setWorkPhotos((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setWorkPhotoPreviews((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoRemove = (idx: number) => {
    setWorkPhotos((prev) => prev.filter((_, i) => i !== idx));
    setWorkPhotoPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in or create an account to list your business.");
      setAuthOpen(true);
      return;
    }

    const form = e.currentTarget;
    const fd = new FormData(form);

    if (!category || !district || !locality) {
      toast.error("Please fill in category, district and locality.");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload work photos to Cloud Storage bucket "business-photos"
      const photoUrls: string[] = [];
      for (const file of workPhotos) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { data: uploadRes, error: uploadErr } = await supabase.storage
          .from("business-photos")
          .upload(path, file);
        if (!uploadErr && uploadRes) {
          const { data: pub } = supabase.storage
            .from("business-photos")
            .getPublicUrl(uploadRes.path);
          if (pub?.publicUrl) photoUrls.push(pub.publicUrl);
        }
      }

      // Map picker plan back to schema plan (free, spark, blaze)
      const { plan: pickedPlan, cycle: pickedCycle } = parsePlanValue(plan);
      const mappedPlan: "free" | "spark" | "blaze" =
        pickedPlan === "free"
          ? "free"
          : pickedPlan === "spark"
            ? "spark"
            : "blaze";

      const cycle: "monthly" | "yearly" = pickedCycle;

      // 2. Call authed server fn to insert business (pending) + payment row
      const result = await createFn({
        data: {
          name: (fd.get("businessName") as string).trim(),
          category_slug: category,
          district_slug: district,
          locality_slug: locality,
          description: (fd.get("description") as string)?.trim() || undefined,
          address: (fd.get("address") as string)?.trim() || undefined,
          phone: (fd.get("phone") as string)?.trim() || undefined,
          whatsapp: (fd.get("whatsapp") as string)?.trim() || undefined,
          email: (fd.get("email") as string)?.trim() || undefined,
          website: (fd.get("website") as string)?.trim() || undefined,
          google_review_link:
            (fd.get("googleReviewLink") as string)?.trim() || undefined,
          promo_offer: (fd.get("promoOffer") as string)?.trim() || undefined,
          photos: photoUrls,
          plan: mappedPlan,
          billing_cycle: cycle,
          referral_code: referralCode || undefined,
          hardware_choice: hardwareChoice,
          extra_hardware_count: extraHardwareCount,
        },
      });

      // 3. Fire form-tracking event (leadconnector connected integration)
      const contactName = (fd.get("contactName") as string) || "";
      const [firstName, ...lastNameParts] = contactName.split(" ");
      const trackingPayload = {
        type: "external_form_submission",
        timestamp: Date.now(),
        formId: "List Your Business Form",
        formData: {
          first_name: firstName,
          last_name: lastNameParts.join(" "),
          email: fd.get("email"),
          phone: fd.get("phone"),
          "contact.business_name": fd.get("businessName"),
          "contact.business_category": category,
          "contact.business_district": district,
          "contact.business_locality": locality,
          "contact.membership_plan": plan,
          "contact.hardware_choice": hardwareChoice,
          "contact.extra_hardware_count": extraHardwareCount,
          "contact.business_id": result.businessId,
          "contact.payment_id": result.paymentId,
        },
        formLabels: {
          first_name: "First Name",
          last_name: "Last Name",
          email: "Email",
          phone: "Phone",
          "contact.business_name": "Business Name",
          "contact.business_category": "Category",
          "contact.business_district": "District",
          "contact.business_locality": "Locality",
          "contact.membership_plan": "Plan",
          "contact.hardware_choice": "Hardware Choice",
          "contact.extra_hardware_count": "Extra Hardware Count",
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
          formName: "List Your Business Form",
        },
      };

      try {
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
        );
      } catch {
        /* tracking fail is non-fatal */
      }

      // 4. Store payment id + token for callback verification after checkout
      if (result.requiresPayment && result.paymentId && result.callbackToken) {
        try {
          localStorage.setItem(
            "vibe.pending_payment.v1",
            JSON.stringify({
              paymentId: result.paymentId,
              token: result.callbackToken,
            }),
          );
          // Set checkout product selection to the matching catalog price id
          const priceId =
            mappedPlan !== "free"
              ? ((PLAN_PRICE_IDS as Record<string, Record<string, string>>)[
                  mappedPlan
                ]?.[cycle] ?? null)
              : null;
          if (priceId) {
            localStorage.setItem(
              "vibe.checkout.selection.v1",
              JSON.stringify({ items: [{ priceId, quantity: 1 }] }),
            );
          }
          localStorage.setItem(
            "vibe.checkout.contact_prefill.v1",
            JSON.stringify({
              fullName: contactName,
              email: (fd.get("email") as string)?.trim() || user.email || "",
              phone: (fd.get("phone") as string)?.trim() || "",
              address: (fd.get("address") as string)?.trim() || "",
              city: locality || district || "",
              country: "MU",
            }),
          );
        } catch {
          /* ignore storage issues */
        }
        toast.success(
          "Business created! Complete payment to submit for approval.",
        );
        navigate("/checkout");
      } else {
        toast.success("Business listing submitted! Pending superadmin review.");
        navigate("/dashboard");
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to create listing.";
      toast.error(msg);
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

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode={authMode}
      />

      <PlanStatusBanner />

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

      <BenefitsSection />
      <HowItWorksSection />

      {/* Signup Form */}
      <section
        id="list-your-business"
        className="max-w-3xl mx-auto mb-16 scroll-mt-20"
      >
        <Card>
          <CardContent className="p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-2">List Your Business</h2>
            <p className="text-muted-foreground mb-6">
              Fill in your business details, choose your membership plan, then
              complete payment to activate your directory listing. Our team will
              prepare your NFC/QR Review Stand.
            </p>

            {!user && !authLoading ? (
              <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-8 text-center my-4 space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">
                    Sign In or Create an Account
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
                    Please log in or sign up first to access the listing form
                    and register your business on Heapspark.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <Button
                    type="button"
                    size="lg"
                    className="w-full sm:w-auto bg-primary text-primary-foreground font-semibold"
                    onClick={() => {
                      setAuthMode("signup");
                      setAuthOpen(true);
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Sign up to list business
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => {
                      setAuthMode("signin");
                      setAuthOpen(true);
                    }}
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Already have an account? Sign in
                  </Button>
                </div>
              </div>
            ) : (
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
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      defaultValue={user?.email ?? ""}
                    />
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

                <MembershipPlanPicker
                  value={plan}
                  onChange={setPlan}
                  hardwareChoice={hardwareChoice}
                  onHardwareChange={setHardwareChoice}
                  extraHardwareCount={extraHardwareCount}
                  onExtraHardwareChange={setExtraHardwareCount}
                />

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

                {/* Upload Photos of Work */}
                <div className="space-y-2 border rounded-xl p-4 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-semibold">
                        Photos of Your Work / Products
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Upload pictures to showcase on your public profile.
                      </p>
                    </div>
                    {workPhotoPreviews.length > 0 && (
                      <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                        {workPhotoPreviews.length} selected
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
                      onChange={handlePhotoSelect}
                    />
                    <span className="text-xs text-muted-foreground">
                      PNG, JPG up to 10MB each
                    </span>
                  </div>

                  {workPhotoPreviews.length > 0 && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-2">
                      {workPhotoPreviews.map((photo, i) => (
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
                            onClick={() => handlePhotoRemove(i)}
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
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Creating listing..."
                    : "Submit & Activate Membership"}{" "}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Submit your details, then complete payment to activate your
                  membership and listing.
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Four Plan Cards */}
      <FourPlanCards
        selectedPlan={plan}
        cycle={plan.endsWith("yearly") ? "yearly" : "monthly"}
        onChoose={(p) => {
          const cycle = plan.endsWith("yearly") ? "yearly" : "monthly";
          choosePlan(p === "free" ? "free" : `${p}-${cycle}`);
        }}
      />

      {/* FAQ */}
      <section className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-8">
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>
              What is included with my membership?
            </AccordionTrigger>
            <AccordionContent>
              A Heapspark business profile, directory placement, direct contact
              buttons (Call, WhatsApp, Website, Directions), and a physical
              Heapspark NFC/QR Review Stand delivered to your business.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>
              How does the NFC/QR Review Stand work?
            </AccordionTrigger>
            <AccordionContent>
              Customers tap their phone or scan the QR code to open your Google
              Review page instantly. No app installation needed.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger>
              When will my business profile be active?
            </AccordionTrigger>
            <AccordionContent>
              Listings enter review upon submission. Once payment is confirmed
              and superadmin approval is complete, your business becomes live on
              Heapspark.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </div>
  );
}
