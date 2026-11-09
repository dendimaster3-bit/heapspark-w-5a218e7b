import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  PackageCheck,
  Globe,
  MessageCircle,
  MapPin,
  FileSearch,
  Search,
  CreditCard,
  UserPlus,
  Rocket,
} from "lucide-react";

interface PricingSectionProps {
  foundingAvailable: boolean;
  slotsLeft: number;
}

export function PricingSection({
  foundingAvailable,
  slotsLeft,
}: PricingSectionProps) {
  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-16">
      {foundingAvailable ? (
        <Card className="border-primary/40 shadow-lg relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
            Founding Member
          </span>
          <CardContent className="p-8 text-center">
            <h2 className="font-bold text-xl mb-1">Founding Business</h2>
            <p className="text-xs text-muted-foreground mb-4">
              First 100 businesses only — {slotsLeft} spots left
            </p>
            <div className="flex items-baseline justify-center gap-2 mb-1">
              <span className="text-4xl font-extrabold text-primary">
                Rs 250
              </span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              or Rs 2,500/year{" "}
              <span className="text-primary">(save Rs 500)</span>
            </p>
            <ul className="text-sm text-left space-y-2 mb-6">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Directory
                profile
              </li>
              <li className="flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-primary" /> NFC/QR Review
                Stand included
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Direct
                enquiries
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> SEO-friendly
                profile
              </li>
            </ul>
            <Button className="w-full" asChild>
              <a href="#signup">Claim Founding Membership</a>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="opacity-60">
          <CardContent className="p-8 text-center">
            <h2 className="font-bold text-xl mb-1">Founding Business</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Founding allocation filled
            </p>
            <p className="text-sm text-muted-foreground">
              The first 100 founding memberships have been activated. Standard
              pricing now applies.
            </p>
          </CardContent>
        </Card>
      )}
      <Card className={!foundingAvailable ? "border-primary/40 shadow-lg" : ""}>
        <CardContent className="p-8 text-center">
          <h2 className="font-bold text-xl mb-1">Standard Membership</h2>
          <p className="text-xs text-muted-foreground mb-4">
            {foundingAvailable
              ? "After the first 100 businesses"
              : "Available now"}
          </p>
          <div className="flex items-baseline justify-center gap-2 mb-1">
            <span className="text-4xl font-extrabold">Rs 500</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            or Rs 5,000/year{" "}
            <span className="text-primary">(save Rs 1,000)</span>
          </p>
          <ul className="text-sm text-left space-y-2 mb-6">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" /> Directory
              profile
            </li>
            <li className="flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-primary" /> NFC/QR Review
              Stand included
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" /> Direct enquiries
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" /> SEO-friendly
              profile
            </li>
          </ul>
          <Button
            variant={foundingAvailable ? "outline" : "default"}
            className="w-full"
            asChild
          >
            <a href="#signup">List My Business</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function BenefitsSection() {
  const benefits = [
    {
      icon: Globe,
      t: "Business Directory Profile",
      d: "A professional public page where customers discover and contact you.",
    },
    {
      icon: PackageCheck,
      t: "NFC/QR Review Stand Included",
      d: "A physical review stand configured for your business.",
    },
    {
      icon: MessageCircle,
      t: "Direct Customer Enquiries",
      d: "Visitors can call, WhatsApp or visit your website in one tap.",
    },
    {
      icon: FileSearch,
      t: "Business Information",
      d: "Display services, contact info, opening hours and photos.",
    },
    {
      icon: MapPin,
      t: "Local Discovery",
      d: "Appear within relevant category, district and locality searches.",
    },
    {
      icon: Search,
      t: "SEO-Friendly Profile",
      d: "A search-engine-friendly Heapspark profile page.",
    },
  ];
  return (
    <section id="benefits" className="max-w-5xl mx-auto mb-16">
      <h2 className="text-2xl font-bold text-center mb-8">
        Membership Benefits
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {benefits.map((b) => (
          <Card key={b.t}>
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
                <b.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold mb-1">{b.t}</h3>
              <p className="text-sm text-muted-foreground">{b.d}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      icon: CreditCard,
      t: "Choose Your Membership",
      d: "Select monthly or annual membership.",
    },
    {
      icon: UserPlus,
      t: "Create Your Profile",
      d: "Provide business details, category, location and images.",
    },
    {
      icon: PackageCheck,
      t: "Receive Your Review Stand",
      d: "We prepare your NFC/QR Review Stand.",
    },
    {
      icon: Rocket,
      t: "Get Discovered",
      d: "Customers find and contact you through Heapspark.",
    },
  ];
  return (
    <section className="max-w-5xl mx-auto mb-16">
      <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((s, i) => (
          <div key={s.t} className="text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mb-3 relative">
              <s.icon className="w-6 h-6" />
              <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border-2 border-primary text-primary text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
            </div>
            <h3 className="font-semibold mb-1 text-sm">{s.t}</h3>
            <p className="text-xs text-muted-foreground">{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
