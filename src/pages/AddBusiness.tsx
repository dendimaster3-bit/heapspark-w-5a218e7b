import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, AlertCircle, Search, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { getCategories } from "@/lib/directory.functions";
import { getDistricts, getLocalities } from "@/lib/phase2b.functions";
import {
  checkBusinessDuplicates,
  submitCommunityBusinessFn,
  getTopContributorsFn,
} from "@/lib/community.functions";
import { submitForm } from "@/lib/form-submissions.functions";
import { useServerFn } from "@tanstack/react-start";

export default function AddBusinessPage() {
  const { user } = useAuthSession();
  const submitFormFn = useServerFn(submitForm);
  const [authOpen, setAuthOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category_slug: "",
    subcategory: "",
    district_slug: "",
    locality_slug: "",
    address: "",
    phone: "",
    whatsapp: "",
    website: "",
    photo_url: "",
  });
  const [isOwnBusiness, setIsOwnBusiness] = useState(false);
  const [confirmPublic, setConfirmPublic] = useState(false);
  const [dupMatches, setDupMatches] = useState<
    { name: string; slug: string; district_slug: string | null }[]
  >([]);
  const [phoneTaken, setPhoneTaken] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => getCategories(),
    staleTime: 1000 * 60 * 10,
  });
  const { data: districts } = useQuery({
    queryKey: ["districts"],
    queryFn: () => getDistricts(),
    staleTime: 1000 * 60 * 10,
  });
  const { data: localities } = useQuery({
    queryKey: ["localities"],
    queryFn: () => getLocalities(),
    staleTime: 1000 * 60 * 10,
  });
  const districtLocalities = (localities ?? []).filter(
    (l) => l.district_slug === form.district_slug,
  );
  const { data: leaderboard } = useQuery({
    queryKey: ["top-contributors"],
    queryFn: () => getTopContributorsFn(),
    staleTime: 1000 * 60 * 5,
  });

  // Live duplicate check (debounced)
  useEffect(() => {
    if (form.name.trim().length < 3) {
      setDupMatches([]);
      setPhoneTaken(false);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await checkBusinessDuplicates({
          data: {
            name: form.name,
            phone: form.phone || form.whatsapp,
            district_slug: form.district_slug,
          },
        });
        setDupMatches(res.matches);
        setPhoneTaken(res.phoneTaken);
      } catch {
        /* ignore */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [form.name, form.phone, form.whatsapp, form.district_slug]);

  const submitMutation = useMutation({
    mutationFn: () => submitCommunityBusinessFn({ data: form }),
    onSuccess: async (res) => {
      if (res.ok) {
        // Record in unified form_submissions (admin Forms inbox)
        try {
          await submitFormFn({
            data: {
              formType: "add_business",
              businessId: null,
              data: { ...form, is_own_business: isOwnBusiness },
              honeypot: "",
            },
          });
        } catch {
          /* silent */
        }
        toast.success(
          res.trusted
            ? "Thanks! Your business is live. You'll earn rewards if the owner claims and upgrades."
            : "Thanks! We'll check it and put it live. You'll earn rewards if the owner claims it and upgrades.",
        );
        setForm({
          name: "",
          category_slug: "",
          subcategory: "",
          district_slug: "",
          locality_slug: "",
          address: "",
          phone: "",
          whatsapp: "",
          website: "",
          photo_url: "",
        });
        setConfirmPublic(false);
      } else {
        toast.error(res.error ?? "Failed to submit");
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isOwnBusiness) {
      window.location.href = "/for-businesses";
      return;
    }
    if (!confirmPublic) {
      toast.error("Please confirm these are public business details.");
      return;
    }
    if (dupMatches.length > 0) {
      toast.error("This business is already on Heapspark.");
      return;
    }
    if (phoneTaken) {
      toast.error("This phone number is already used by another business.");
      return;
    }
    submitMutation.mutate();
  };

  if (!user) {
    return (
      <>
        <SEOHead
          title="Add a Business — Heapspark"
          description="Add a local Mauritian business to Heapspark and earn rewards when the owner claims it."
          canonical="/add-a-business"
        />
        <div className="container max-w-2xl py-16">
          <div className="text-center space-y-6">
            <h1 className="text-3xl md:text-4xl font-bold">Add a Business</h1>
            <p className="text-lg text-muted-foreground">
              Sign in to add a local business to Heapspark. You'll earn rewards
              if the owner claims it and upgrades.
            </p>
            <div className="flex justify-center gap-3">
              <Button onClick={() => setAuthOpen(true)} size="lg">
                Sign in / Sign up
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/for-businesses">List your own business</Link>
              </Button>
            </div>
          </div>
          <AuthDialog
            open={authOpen}
            onOpenChange={setAuthOpen}
            defaultMode="signup"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title="Add a Business — Heapspark"
        description="Add a local Mauritian business to Heapspark and earn rewards when the owner claims it."
        canonical="/add-a-business"
      />
      <div className="container max-w-2xl py-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">Add a Business</h1>
          <p className="text-muted-foreground">
            Know a local business that's not on Heapspark yet? Add it and earn
            rewards when the owner claims it and upgrades.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Business name with live duplicate check */}
          <div className="space-y-2">
            <Label htmlFor="name">Business name</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Le Jardin"
            />
            {dupMatches.length > 0 && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 space-y-2">
                <p className="text-sm font-semibold text-amber-600 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> Already on Heapspark
                </p>
                {dupMatches.map((m) => (
                  <Link
                    key={m.slug}
                    to={`/business/${m.slug}`}
                    className="block text-sm text-primary hover:underline"
                  >
                    {m.name}
                    {m.district_slug ? ` · ${m.district_slug}` : ""} · View
                  </Link>
                ))}
                <p className="text-xs text-muted-foreground">
                  Is this a different business? Tell us — continue submitting
                  and our team will check.
                </p>
              </div>
            )}
            {phoneTaken && (
              <p className="text-sm text-destructive flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> This phone number is already
                used by another business.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                required
                value={form.category_slug}
                onChange={(e) =>
                  setForm({ ...form, category_slug: e.target.value })
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select category</option>
                {categories?.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategory">Subcategory (optional)</Label>
              <Input
                id="subcategory"
                value={form.subcategory}
                onChange={(e) =>
                  setForm({ ...form, subcategory: e.target.value })
                }
                placeholder="e.g. Restaurants"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="district">District</Label>
              <select
                id="district"
                required
                value={form.district_slug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    district_slug: e.target.value,
                    locality_slug: "",
                  })
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select district</option>
                {districts?.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="locality">Locality</Label>
              <select
                id="locality"
                required
                value={form.locality_slug}
                onChange={(e) =>
                  setForm({ ...form, locality_slug: e.target.value })
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                disabled={!form.district_slug}
              >
                <option value="">Select locality</option>
                {districtLocalities.map((l) => (
                  <option key={l.slug} value={l.slug}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address (optional)</Label>
            <Input
              id="address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street address"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+230 1234 5678"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp (optional)</Label>
              <Input
                id="whatsapp"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="+230 1234 5678"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="website">Website or Facebook (optional)</Label>
              <Input
                id="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="photo">Photo URL (optional)</Label>
              <Input
                id="photo"
                value={form.photo_url}
                onChange={(e) =>
                  setForm({ ...form, photo_url: e.target.value })
                }
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isOwnBusiness}
                onChange={(e) => setIsOwnBusiness(e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm">
                This is my own business (takes me to List Your Business instead)
              </span>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmPublic}
                onChange={(e) => setConfirmPublic(e.target.checked)}
                className="mt-1"
                required
              />
              <span className="text-sm">
                These are public business details, not someone's private
                information.
              </span>
            </label>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? "Submitting…" : "Add this business"}
          </Button>
        </form>

        {/* Leaderboard */}
        {leaderboard && leaderboard.length > 0 && (
          <Card>
            <CardContent className="pt-6">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-primary" /> Top Contributors
                This Month
              </h2>
              <div className="space-y-2">
                {leaderboard.slice(0, 5).map((entry, i) => (
                  <div
                    key={entry.user_id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i < 3 ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                      >
                        {i + 1}
                      </span>
                      {entry.full_name}
                    </span>
                    <span className="font-semibold">{entry.count} added</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
