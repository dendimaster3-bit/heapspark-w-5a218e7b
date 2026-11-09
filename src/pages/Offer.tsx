import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Globe,
  Star,
  MessageCircle,
  Zap,
  CheckCircle,
  Headphones,
  Settings,
  Minus,
  Plus,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fireConfetti as confetti } from "@/lib/confetti";
import { SEOHead } from "@/components/SEOHead";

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

export default function Offer() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    referralCode: "",
  });

  const [orangeQty, setOrangeQty] = useState(0);
  const [blackQty, setBlackQty] = useState(0);
  const [standQty, setStandQty] = useState(0);

  useEffect(() => {
    // Removed direct title setting
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <SEOHead
        title="Special Offer"
        description="Offer available till stock last. Choose from our premium QR Code or NFC-enabled plates and stands to transform your customer engagement."
        canonical="/offer"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Special Offer",
          description:
            "Offer available till stock last. Choose from our premium QR Code or NFC-enabled plates and stands to transform your customer engagement.",
        }}
      />
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none -translate-y-1/2"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center rounded-full border font-semibold mb-6 bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm">
            🚀 Your Digital Growth Operator in Mauritius
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto mb-6 leading-tight">
            Offer available till stock last
          </h1>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-20 bg-secondary/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Products
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choose from our premium QR Code or NFC-enabled plates and stands
              to transform your customer engagement.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="rounded-lg border bg-card text-card-foreground shadow-xs overflow-hidden hover:border-primary/50 transition-colors flex flex-col">
              <div className="aspect-square bg-muted/30 p-2 flex items-center justify-center">
                <img
                  src="https://vibe.filesafe.space/1775657520890270080/attachments/0ab33424-169f-4def-8628-af5d0bb55903.png"
                  alt="Heapspark Plate (Orange)"
                  className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-lg"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">
                  Heapspark Plate (Orange)
                </h3>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-primary font-semibold">
                    Rs300 / month
                  </span>
                  <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                    49 in stock
                  </div>
                </div>
                <Button variant="secondary" className="w-full">
                  Add to Order
                </Button>
              </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-xs overflow-hidden hover:border-primary/50 transition-colors flex flex-col">
              <div className="aspect-square bg-muted/30 p-2 flex items-center justify-center">
                <img
                  src="https://vibe.filesafe.space/1775657520890270080/attachments/f35516cc-caee-44f7-9739-5211a7c383c1.png"
                  alt="Heapspark Plate (Black)"
                  className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-lg"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">
                  Heapspark Plate (Black)
                </h3>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-primary font-semibold">
                    Rs300 / month
                  </span>
                  <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                    44 in stock
                  </div>
                </div>
                <Button variant="secondary" className="w-full">
                  Add to Order
                </Button>
              </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-xs overflow-hidden hover:border-primary/50 transition-colors flex flex-col">
              <div className="aspect-square bg-muted/30 p-2 flex items-center justify-center">
                <img
                  src="https://vibe.filesafe.space/1775657520890270080/attachments/8cc7d5bb-19a3-42ab-94f8-a7a635ecccfc.png"
                  alt="Heapspark Stand (NFC tag)"
                  className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-lg"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">
                  Heapspark Stand (NFC tag)
                </h3>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-primary font-semibold">
                    Rs500 / month
                  </span>
                  <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                    93 in stock
                  </div>
                </div>
                <Button variant="secondary" className="w-full">
                  Add to Order
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mb-4">
              The Complete Package
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              More than just review plates - get a complete digital business
              solution included with your monthly subscription.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <FeatureCard
              icon={Globe}
              title="Free Website (One Page)"
              desc="Hosting and maintenance included"
            />
            <FeatureCard
              icon={Star}
              title="Free Google My Business"
              desc="Profile setup and optimization"
            />
            <FeatureCard
              icon={MessageCircle}
              title="Free WhatsApp Channel"
              desc="Direct communication with customers"
            />
            <FeatureCard
              icon={Zap}
              title="Unlimited Requests"
              desc="No limits on support requests"
            />
            <FeatureCard
              icon={CheckCircle}
              title="Perfect for Small Businesses"
              desc="Designed specifically for local businesses"
            />
            <FeatureCard
              icon={Headphones}
              title="Priority WhatsApp Support"
              desc="Get help when you need it"
            />
            <FeatureCard
              icon={Settings}
              title="Setup Fee Waived"
              desc="Free setup and configuration"
            />
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-24 bg-primary/5 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80 pointer-events-none"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-xl mx-auto">
            <div className="rounded-lg border border-primary/20 shadow-2xl shadow-primary/10 bg-card/95 backdrop-blur-xl">
              <div className="p-8 md:p-12">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-2">Claim Your Offer</h2>
                  <p className="text-muted-foreground">
                    Fill out the form below to secure your review plate and
                    digital package.
                  </p>
                </div>
                <form
                  className="space-y-6"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setIsSubmitting(true);
                    try {
                      const [firstName, ...lastNameParts] =
                        formData.name.split(" ");
                      const lastName = lastNameParts.join(" ");

                      const trackingPayload = {
                        type: "external_form_submission",
                        timestamp: Date.now(),
                        formId: "Heapspark Offer form",
                        formData: {
                          first_name: firstName,
                          last_name: lastName,
                          email: formData.email,
                          phone: formData.phone,
                          "contact.referral_code": formData.referralCode,
                          "contact.heapspark_plate_orange_qty":
                            orangeQty.toString(),
                          "contact.heapspark_plate_black_qty":
                            blackQty.toString(),
                          "contact.heapspark_stand_qty": standQty.toString(),
                        },
                        formLabels: {
                          first_name: "First Name",
                          last_name: "Last Name",
                          email: "Email Address",
                          phone: "Phone Number",
                          "contact.referral_code": "Referral Code",
                          "contact.heapspark_plate_orange_qty":
                            "Heapspark Plate (Orange) Qty",
                          "contact.heapspark_plate_black_qty":
                            "Heapspark Plate (Black) Qty",
                          "contact.heapspark_stand_qty": "Heapspark Stand Qty",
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
                          deviceType: /Mobile|Android|iPhone/i.test(
                            navigator.userAgent,
                          )
                            ? "mobile"
                            : "desktop",
                          source: "ai_studio",
                          projectId: PROJECT_ID,
                          formName: "Heapspark Offer Form",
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
                      );

                      confetti({
                        particleCount: 100,
                        spread: 70,
                        origin: { y: 0.6 },
                      });

                      toast({
                        title: "Order Received!",
                        description:
                          "We'll be in touch shortly to confirm your order details.",
                      });

                      setFormData({
                        name: "",
                        email: "",
                        phone: "",
                        referralCode: "",
                      });
                      setOrangeQty(0);
                      setBlackQty(0);
                      setStandQty(0);
                    } catch (error) {
                      toast({
                        title: "Error submitting order",
                        description:
                          "Please try again later or contact us directly.",
                        variant: "destructive",
                      });
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                >
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Mobile Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        required
                        placeholder="+230 5555 5555"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="referralCode">
                        Referral Code (Optional)
                      </Label>
                      <Input
                        id="referralCode"
                        placeholder="Enter referral code if any"
                        value={formData.referralCode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            referralCode: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-border">
                    <Label className="text-base">
                      Select Products & Quantities
                    </Label>
                    <div className="gap-4 flex flex-col">
                      <ProductSelector
                        name="Heapspark Plate (Orange)"
                        price="Rs300 / month"
                        stock="49 left"
                        img="https://vibe.filesafe.space/1775657520890270080/attachments/0ab33424-169f-4def-8628-af5d0bb55903.png"
                        qty={orangeQty}
                        setQty={setOrangeQty}
                      />
                      <ProductSelector
                        name="Heapspark Plate (Black)"
                        price="Rs300 / month"
                        stock="44 left"
                        img="https://vibe.filesafe.space/1775657520890270080/attachments/f35516cc-caee-44f7-9739-5211a7c383c1.png"
                        qty={blackQty}
                        setQty={setBlackQty}
                      />
                      <ProductSelector
                        name="Heapspark Stand (NFC tag)"
                        price="Rs500 / month"
                        stock="93 left"
                        img="https://vibe.filesafe.space/1775657520890270080/attachments/8cc7d5bb-19a3-42ab-94f8-a7a635ecccfc.png"
                        qty={standQty}
                        setQty={setStandQty}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    size="lg"
                    className="w-full h-14 text-lg mt-4 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                  >
                    {isSubmitting ? "Processing..." : "Complete Order"}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground mt-4">
                    By submitting this form, you agree to our Terms of Service
                    and Privacy Policy.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: any;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-4 p-6 rounded-2xl bg-secondary/20 border border-border/50 hover:bg-secondary/40 transition-colors">
      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <div>
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function ProductSelector({
  name,
  price,
  stock,
  img,
  qty,
  setQty,
}: {
  name: string;
  price: string;
  stock: string;
  img: string;
  qty: number;
  setQty: (q: number) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl border-2 transition-all border-border hover:border-primary/30 bg-background/50">
      <div className="flex items-center gap-4 w-full sm:w-auto flex-1 mb-4 sm:mb-0">
        <img
          src={img}
          alt={name}
          className="w-16 h-16 object-contain rounded-md bg-white/5 p-1"
        />
        <div className="flex-1">
          <p className="font-semibold text-sm sm:text-base leading-tight">
            {name}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{price}</p>
        </div>
        <div className="items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-destructive text-destructive-foreground shrink-0 hidden sm:flex">
          {stock}
        </div>
      </div>
      <div className="flex items-center justify-between w-full sm:w-auto gap-4">
        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-destructive text-destructive-foreground shrink-0 sm:hidden">
          {stock}
        </div>
        <div className="flex items-center gap-3 bg-background rounded-full border border-border p-1">
          <button
            type="button"
            onClick={() => setQty(Math.max(0, qty - 1))}
            className="flex items-center justify-center h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
            disabled={qty <= 0}
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-6 text-center font-semibold text-sm">{qty}</span>
          <button
            type="button"
            onClick={() => setQty(qty + 1)}
            className="flex items-center justify-center h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
