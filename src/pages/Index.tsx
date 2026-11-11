import { useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { Input } from "@/components/ui/input";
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
import {
  BusinessCard,
  EmptyDirectoryState,
} from "@/components/directory/BusinessCard";
import {
  DISTRICTS,
  getDistrict,
  getCategory,
  mapBusinessRow,
} from "@/data/directory";
import {
  useCategories,
  useFeaturedBusinesses,
  useFoundingCount,
  useSettings,
} from "@/hooks/use-directory-data";
import * as Icons from "lucide-react";
import {
  Search,
  MapPin,
  CheckCircle2,
  Nfc,
  QrCode,
  Smartphone,
  ArrowRight,
  Star,
  Globe,
  MessageCircle,
  FileSearch,
  CreditCard,
  UserPlus,
  PackageCheck,
  Rocket,
} from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [district, setDistrict] = useState("all");

  const { data: categoriesData } = useCategories();
  const { data: featuredRows } = useFeaturedBusinesses();
  const { data: foundingCount = 0 } = useFoundingCount();
  const { data: settings } = useSettings();

  const CATEGORIES = categoriesData ?? [];
  const featured = (featuredRows ?? []).map(mapBusinessRow);
  const popularCategories = CATEGORIES.slice(0, 8);

  const foundingSpots = settings?.founding_spots ?? 100;
  const slotsLeft = Math.max(0, foundingSpots - foundingCount);
  const isFoundingAvailable = slotsLeft > 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category !== "all") params.set("category", category);
    if (district !== "all") params.set("district", district);
    navigate(`/directory?${params.toString()}`);
  };

  const faqs = [
    {
      question: "What is the Heapspark Business Directory?",
      answer:
        "Heapspark is a local business discovery platform helping consumers find and contact businesses across Mauritius.",
    },
    {
      question: "How much does it cost to list my business?",
      answer:
        "The first 100 qualifying businesses can join for Rs 250/month or Rs 2,500/year, locked for life. After the founding allocation is filled, membership is Rs 250/month or Rs 2,500/year.",
    },
    {
      question: "Is there a free listing?",
      answer:
        "No. Heapspark is a membership-based business directory. Every active listing requires an active Heapspark membership.",
    },
    {
      question: "What is included with my membership?",
      answer:
        "A Heapspark business profile, directory visibility, direct contact options and a configured NFC/QR Google Review Stand, plus other benefits described in the membership.",
    },
    {
      question: "Is the NFC/QR Review Stand included?",
      answer:
        "Yes. A Heapspark NFC/QR Review Stand is included as part of the business membership.",
    },
    {
      question: "Can customers contact me through Heapspark?",
      answer:
        "Yes. Depending on the information you supply, visitors can call, WhatsApp, visit your website or request directions.",
    },
    {
      question: "Can I select my business category and location?",
      answer:
        "Yes. Businesses choose their appropriate category, district and locality during onboarding.",
    },
    {
      question: "Can I upgrade to a website?",
      answer:
        "Yes. Heapspark Smart Website services remain available separately.",
    },
  ];

  return (
    <div className="flex flex-col">
      <SEOHead
        title="Find Local Businesses in Mauritius"
        description="Find trusted local businesses across Mauritius — restaurants, salons, services and pros. List your business with a Heapspark NFC/QR Review Stand included."
        canonical="/"
        ogImage="https://vibe.filesafe.space/1777481850115067753/attachments/4716af43-394f-4b7e-8774-7e7b1296db8f.jpg"
        schemaJson={[
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Heapspark",
            url: "https://heapspark.com",
            description:
              "Mauritius local business directory and growth platform.",
            address: { "@type": "PostalAddress", addressCountry: "MU" },
            telephone: "+23058957813",
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Heapspark",
            url: "https://heapspark.com",
            potentialAction: {
              "@type": "SearchAction",
              target: "https://heapspark.com/directory?q={query}",
              "query-input": "required name=query",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        ]}
      />

      {/* Hero + Directory Search */}
      <section className="relative py-20 lg:py-28 overflow-hidden bg-gradient-to-b from-primary/15 via-background to-background">
        <div className="container px-4 md:px-6 relative z-10">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center rounded-full border border-transparent bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold mb-6">
              🇲🇺 Discover Local. Grow Local.
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">
              Find Local Businesses Across Mauritius
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Search businesses, services and professionals near you.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="max-w-4xl mx-auto bg-card border rounded-2xl p-4 md:p-5 shadow-lg grid gap-3 md:grid-cols-[1fr_auto_auto_auto]"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Restaurant, plumber, salon, dentist..."
                className="pl-9 h-12"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-12 w-full md:w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger className="h-12 w-full md:w-[160px]">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Districts</SelectItem>
                {DISTRICTS.map((d) => (
                  <SelectItem key={d.slug} value={d.slug}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" size="lg" className="h-12 md:px-8">
              <Search className="w-4 h-4 mr-2" /> Search Businesses
            </Button>
          </form>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
            <Button variant="outline" size="lg" asChild>
              <Link to="/for-businesses">
                <UserPlus className="w-4 h-4 mr-2" /> List Your Business
              </Link>
            </Button>
            <p className="text-sm text-muted-foreground">
              Discover businesses across all 9 districts of Mauritius.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Businesses - Moved above Browse Popular Categories */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Featured Local Businesses
            </h2>
            <p className="text-muted-foreground">
              A selection of businesses discovered on Heapspark.
            </p>
          </div>
          {featured.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((b) => (
                <BusinessCard key={b.slug} business={b} />
              ))}
            </div>
          ) : (
            <EmptyDirectoryState />
          )}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Browse Popular Categories
            </h2>
            <p className="text-muted-foreground">
              Find trusted businesses by category across Mauritius.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {popularCategories.map((c) => {
              const Icon =
                (c.icon ? (Icons as any)[c.icon] : null) || Icons.Store;
              return (
                <Link key={c.slug} to={`/category/${c.slug}`}>
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all h-full text-center">
                    <CardContent className="p-5 flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <p className="font-semibold text-sm">{c.name}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link to="/categories">
                View All Categories <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Browse by District */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Explore Businesses Across Mauritius
            </h2>
            <p className="text-muted-foreground">
              Browse businesses in each of the 9 districts.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
            {DISTRICTS.map((d) => (
              <Link key={d.slug} to={`/businesses/${d.slug}`}>
                <Card className="hover:border-primary/50 hover:shadow-md transition-all">
                  <CardContent className="p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{d.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.localities.length} localities
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Business Owner CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container px-4 md:px-6 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Own a Business in Mauritius?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-3">
            Put your business where customers can find you.
          </p>
          <p className="text-primary-foreground/80 mb-8">
            Join Heapspark and get more than a directory listing. Build your
            online presence, make it easier for customers to contact you and
            receive your Heapspark NFC/QR Google Review Stand as part of your
            membership.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/for-businesses">List My Business</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
              asChild
            >
              <Link to="/for-businesses#benefits">See Membership Benefits</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Founding Member Offer / Standard Pricing */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <Card className="max-w-3xl mx-auto border-primary/30 shadow-lg overflow-hidden">
            <CardContent className="p-8 md:p-10 text-center">
              {isFoundingAvailable ? (
                <>
                  <span className="inline-flex items-center rounded-full bg-primary text-primary-foreground px-3 py-1 text-xs font-bold mb-4">
                    Founding Member Offer
                  </span>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">
                    First 100 Businesses Only
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    {slotsLeft} founding spots remaining
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-6">
                    <div>
                      <p className="text-3xl font-extrabold text-primary">
                        Rs 250
                        <span className="text-base font-normal text-muted-foreground">
                          /month
                        </span>
                      </p>
                    </div>
                    <span className="text-muted-foreground">or</span>
                    <div>
                      <p className="text-3xl font-extrabold text-primary">
                        Rs 2,500
                        <span className="text-base font-normal text-muted-foreground">
                          /year
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Save Rs 500 with annual membership
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-medium mb-6 flex items-center justify-center gap-2">
                    <PackageCheck className="w-4 h-4 text-primary" /> Heapspark
                    NFC/QR Review Stand Included
                  </p>
                  <Button size="lg" asChild>
                    <Link to="/for-businesses">
                      Become a Founding Member{" "}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                  <p className="text-xs text-muted-foreground mt-4">
                    Available to the first 100 activated Heapspark Business
                    memberships.
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center rounded-full bg-muted text-muted-foreground px-3 py-1 text-xs font-bold mb-4">
                    Heapspark Business Membership
                  </span>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">
                    Grow Your Local Presence with Heapspark
                  </h2>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-6">
                    <div>
                      <p className="text-3xl font-extrabold text-primary">
                        Rs 500
                        <span className="text-base font-normal text-muted-foreground">
                          /month
                        </span>
                      </p>
                    </div>
                    <span className="text-muted-foreground">or</span>
                    <div>
                      <p className="text-3xl font-extrabold text-primary">
                        Rs 5,000
                        <span className="text-base font-normal text-muted-foreground">
                          /year
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Save Rs 1,000 with annual membership
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-medium mb-6 flex items-center justify-center gap-2">
                    <PackageCheck className="w-4 h-4 text-primary" /> Heapspark
                    NFC/QR Review Stand Included
                  </p>
                  <Button size="lg" asChild>
                    <Link to="/for-businesses">
                      List My Business <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Membership Benefits */}
      <section id="benefits" className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              What's Included With Your Membership
            </h2>
            <p className="text-muted-foreground">
              Everything you need to get discovered and grow.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {[
              {
                icon: Globe,
                title: "Business Directory Profile",
                desc: "A professional public page where customers discover and contact you.",
              },
              {
                icon: PackageCheck,
                title: "NFC/QR Review Stand Included",
                desc: "A physical Heapspark review stand configured for your business.",
              },
              {
                icon: MessageCircle,
                title: "Direct Customer Enquiries",
                desc: "Visitors can call, WhatsApp or visit your website in one tap.",
              },
              {
                icon: FileSearch,
                title: "Business Information",
                desc: "Display services, contact info, opening hours and photos.",
              },
              {
                icon: MapPin,
                title: "Local Discovery",
                desc: "Appear within relevant category, district and locality searches.",
              },
              {
                icon: Search,
                title: "SEO-Friendly Profile",
                desc: "A search-engine-friendly Heapspark profile page for your business.",
              },
            ].map((b) => (
              <Card key={b.title} className="h-full">
                <CardContent className="p-5">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
                    <b.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold mb-1">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Joining Heapspark Is Simple
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: CreditCard,
                title: "Choose Your Membership",
                desc: "Select monthly or annual membership.",
              },
              {
                icon: UserPlus,
                title: "Create Your Profile",
                desc: "Provide business details, category, location and images.",
              },
              {
                icon: PackageCheck,
                title: "Receive Your Review Stand",
                desc: "We prepare your NFC/QR Google Review Stand.",
              },
              {
                icon: Rocket,
                title: "Get Discovered",
                desc: "Customers find and contact you through Heapspark.",
              },
            ].map((s, i) => (
              <div key={s.title} className="text-center">
                <div className="relative w-14 h-14 mx-auto rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mb-4">
                  <s.icon className="w-6 h-6" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border-2 border-primary text-primary text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-semibold mb-1">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Review Stand Included */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
            <div>
              <h2 className="text-3xl font-bold mb-4">
                Your Review Stand Is Included
              </h2>
              <p className="text-muted-foreground mb-6">
                Every Heapspark Business membership includes an NFC/QR Review
                Stand configured for your business, making it simple for
                customers to access your Google review page.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Nfc className="w-5 h-5 text-primary" /> Tap with NFC
                </li>
                <li className="flex items-center gap-3">
                  <QrCode className="w-5 h-5 text-primary" /> Scan with QR
                </li>
                <li className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-primary" /> No app
                  required
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary" /> Easy for
                  customers to use
                </li>
              </ul>
            </div>
            <div className="rounded-2xl overflow-hidden bg-card border p-8 flex items-center justify-center">
              <img
                src="https://vibe.filesafe.space/1775657520890270080/attachments/8cc7d5bb-19a3-42ab-94f8-a7a635ecccfc.png"
                alt="Heapspark NFC/QR Review Stand"
                className="max-h-72 object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Smart Website Upsell */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-sm font-semibold text-primary mb-2">
              Need More Than a Directory Profile?
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Upgrade Your Online Presence
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Take your Heapspark presence further with a professionally managed
              Smart Website — mobile-friendly design, hosting, SEO foundations,
              booking and lead generation.
            </p>
            <Button size="lg" variant="outline" asChild>
              <Link to="/offer/smart-website">
                Explore Smart Websites <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem
                  key={i}
                  value={`item-${i}`}
                  className="bg-card border rounded-lg px-6"
                >
                  <AccordionTrigger className="text-left font-semibold py-4 hover:no-underline">
                    {f.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-4">
                    {f.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Final Business CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container px-4 md:px-6 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Discovered?
          </h2>
          <p className="text-primary-foreground/90 mb-8">
            Join the Heapspark Business Directory today.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link to="/for-businesses">List My Business</Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Index;
