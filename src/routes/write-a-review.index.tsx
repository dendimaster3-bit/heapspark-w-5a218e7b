import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Search,
  Star,
  Plus,
  MapPin,
  ArrowRight,
  Building2,
} from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { supabase } from "@/integrations/supabase/client";
import {
  searchBusinessesForReviewFn,
  type ReviewSearchHit,
} from "@/lib/reviews-page.functions";
import { createBusiness } from "@/lib/businesses.functions";
import { CATEGORIES, DISTRICTS } from "@/data/directory";

export const Route = createFileRoute("/write-a-review/")({
  component: WriteAReviewPage,
});

function slugifyName(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function WriteAReviewPage() {
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<ReviewSearchHit | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Add-it form state
  const [addName, setAddName] = useState("");
  const [addCategory, setAddCategory] = useState("");
  const [addDistrict, setAddDistrict] = useState("");
  const [addLocality, setAddLocality] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const match = document.cookie
      .split("; ")
      .find((c) => c.startsWith("hs_ref="));
    if (match) setReferralCode(decodeURIComponent(match.split("=")[1]));
  }, []);

  const { user } = useAuthSession();
  const doSearch = useServerFn(searchBusinessesForReviewFn);
  const createBusinessFn = useServerFn(createBusiness);

  const { data: searchResults } = useQuery({
    queryKey: ["review-search", search],
    queryFn: () => doSearch({ data: { query: search } }),
    enabled: search.trim().length >= 2,
    staleTime: 1000 * 30,
  });

  const results = (searchResults ?? []) as ReviewSearchHit[];

  const districtsForCategory = useMemo(() => {
    if (!addDistrict) return [];
    const d = DISTRICTS.find((x) => x.slug === addDistrict);
    return d?.localities ?? [];
  }, [addDistrict]);

  function handlePick(hit: ReviewSearchHit) {
    setPicked(hit);
    setSearch("");
    if (!user) {
      setAuthOpen(true);
      toast.info("Sign up or sign in to write your review.");
    } else {
      goReview(hit.slug);
    }
  }

  function goReview(slug: string) {
    window.location.assign(`/business/${slug}?review=1&src=nfc`);
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (!addName.trim() || !addCategory || !addDistrict || !addLocality) {
      toast.error(
        "Please fill in the business name, category, district and locality.",
      );
      return;
    }
    void submitAddIt();
  }

  async function submitAddIt() {
    setBusy(true);
    try {
      const res = await createBusinessFn({
        data: {
          name: addName.trim(),
          category_slug: addCategory,
          district_slug: addDistrict,
          locality_slug: addLocality,
          phone: addPhone.trim() || undefined,
          plan: "free" as const,
          referral_code: referralCode || undefined,
        },
      });
      const slug = (res as { businessSlug?: string })?.businessSlug;
      toast.success(
        "Business submitted for approval. Your review will be saved and appear once the listing is approved.",
      );
      setAddOpen(false);
      if (slug) {
        goReview(slug);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit the business.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container py-10 max-w-2xl">
      <SEOHead
        title="Write a review | Heapspark"
        description="Find a local Mauritian business and leave your review on Heapspark. Owners can reply but never delete reviews."
        canonical="/write-a-review"
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Star className="w-7 h-7 text-primary fill-primary" /> Write a review
        </h1>
        <p className="text-muted-foreground mt-2">
          Search for the business you visited. If it is not on Heapspark yet,
          you can add it in one step.
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Which business are you reviewing?"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          autoComplete="off"
        />
        {search.trim().length >= 2 && results.length > 0 && (
          <div className="absolute z-20 left-0 right-0 mt-2 rounded-lg border bg-card shadow-lg overflow-hidden">
            {results.map((hit) => (
              <button
                key={hit.id}
                type="button"
                onClick={() => handlePick(hit)}
                className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted transition-colors border-b last:border-b-0"
              >
                {hit.logo ? (
                  <img
                    src={hit.logo}
                    alt={hit.name}
                    className="w-9 h-9 rounded-lg object-cover bg-muted shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                    {hit.name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate">{hit.name}</p>
                  <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {(hit.district_slug ?? "").replace(/-/g, " ")}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </button>
            ))}
          </div>
        )}
        {search.trim().length >= 2 && results.length === 0 && (
          <div className="mt-4">
            <Card>
              <CardContent className="p-6 text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  No business found for{" "}
                  <span className="font-medium text-foreground">
                    "{search}"
                  </span>
                  .
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setAddName(search.trim());
                    setAddOpen(true);
                    setSearch("");
                  }}
                >
                  <Plus className="w-4 h-4 mr-1.5" /> Add it to Heapspark
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Selected business */}
      {picked && (
        <Card className="mb-6">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
              {picked.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm truncate">{picked.name}</p>
              <p className="text-xs text-muted-foreground">
                {(picked.district_slug ?? "").replace(/-/g, " ")}
              </p>
            </div>
            <Button size="sm" onClick={() => goReview(picked.slug)}>
              <Star className="w-3.5 h-3.5 mr-1.5" /> Review
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add-it form */}
      {addOpen && (
        <Card className="mb-6">
          <CardContent className="p-5 space-y-4">
            <div>
              <h2 className="font-semibold flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Add a business
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Add the business so you can review it. It goes live after
                Heapspark approves it; your review is saved and appears once it
                is approved.
              </p>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="add-name">Business name</Label>
                <Input
                  id="add-name"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  required
                  placeholder="e.g. Chez Toto"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={addCategory} onValueChange={setAddCategory}>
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
                <div className="space-y-1.5">
                  <Label>District</Label>
                  <Select value={addDistrict} onValueChange={setAddDistrict}>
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
              </div>
              {districtsForCategory.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Locality</Label>
                  <Select value={addLocality} onValueChange={setAddLocality}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose locality" />
                    </SelectTrigger>
                    <SelectContent>
                      {districtsForCategory.map((l) => (
                        <SelectItem key={l} value={l}>
                          {l.replace(/-/g, " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="add-phone">Phone (optional)</Label>
                <Input
                  id="add-phone"
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="+230 …"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button type="submit" disabled={busy}>
                  {busy ? "Submitting…" : "Add & write review"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* How reviews work */}
      <Accordion type="single" collapsible className="mt-8">
        <AccordionItem value="how">
          <AccordionTrigger className="text-sm">
            How reviews work
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                • Any signed-in user can leave one review per business. You
                cannot review a business you own.
              </p>
              <p>
                • Owners can reply to a review but they can never delete or edit
                a review they did not write.
              </p>
              <p>
                • A review is Verified when it is left from an in-store NFC or
                QR review stand, or when the reviewer has an enquiry or job
                application with that business.
              </p>
              <p>
                • Use the Report link on any review. Reviews with three or more
                reports are hidden until our team reviews them.
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode="signup"
      />
    </div>
  );
}

export default WriteAReviewPage;
