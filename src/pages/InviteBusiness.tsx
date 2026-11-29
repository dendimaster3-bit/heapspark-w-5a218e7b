import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  CheckCircle2,
  Mail,
  TrendingUp,
  Copy,
  Send,
  MessageCircle,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { getCategories } from "@/lib/directory.functions";
import { getDistricts, getLocalities } from "@/lib/phase2b.functions";
import { inviteBusinessFn } from "@/lib/invite.functions";
import { submitForm } from "@/lib/form-submissions.functions";
import { useServerFn } from "@tanstack/react-start";

export default function InviteBusinessPage() {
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
    owner_name: "",
    owner_email: "",
    owner_phone: "",
  });
  const [result, setResult] = useState<{
    invite_link?: string;
    business_name?: string;
  } | null>(null);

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

  const inviteMutation = useMutation({
    mutationFn: () => inviteBusinessFn({ data: form }),
    onSuccess: async (res) => {
      if (res.ok) {
        // Record in unified form_submissions (admin Forms inbox)
        try {
          await submitFormFn({
            data: {
              formType: "add_business",
              businessId: null,
              data: { ...form },
              honeypot: "",
            },
          });
        } catch {
          /* silent */
        }
        setResult({
          invite_link: res.invite_link,
          business_name: form.name,
        });
        toast.success("Invite sent to the business owner!");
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
          owner_name: "",
          owner_email: "",
          owner_phone: "",
        });
      } else {
        toast.error(res.error ?? "Failed to send invite");
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    inviteMutation.mutate();
  };

  const shareWhatsApp = (link: string, bizName: string) => {
    const msg = encodeURIComponent(
      `Hi! Your business "${bizName}" is now listed on Heapspark. Claim it free here: ${link}`,
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const shareNative = async (link: string, bizName: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Claim ${bizName} on Heapspark`,
          text: `Your business "${bizName}" is on Heapspark. Claim it free:`,
          url: link,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      navigator.clipboard?.writeText(link);
      toast.success("Link copied");
    }
  };

  if (!user) {
    return (
      <>
        <SEOHead
          title="Invite a Business to Claim — Heapspark"
          description="Add a local business and invite the owner to claim it. Earn monthly cash rewards when they upgrade."
          canonical="/invite-business"
        />
        <div className="container max-w-2xl py-16">
          <div className="text-center space-y-6">
            <h1 className="text-3xl md:text-4xl font-bold">
              Invite a Business to Claim
            </h1>
            <p className="text-lg text-muted-foreground">
              Add a local business and send the owner a claim link. When they
              upgrade, you earn <strong>monthly cash rewards</strong>.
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

  if (result) {
    return (
      <>
        <SEOHead
          title="Invite Sent — Heapspark"
          description="Your business invite has been sent."
          canonical="/invite-business"
        />
        <div className="container max-w-2xl py-16 space-y-6 text-center">
          <CheckCircle2 className="w-16 h-16 text-primary mx-auto" />
          <h1 className="text-3xl font-bold">Invite sent!</h1>
          <p className="text-muted-foreground">
            We emailed the owner of <strong>{result.business_name}</strong> a
            link to claim their listing. You'll earn monthly cash rewards when
            they upgrade to Spark or Blaze.
          </p>

          {result.invite_link && (
            <div className="space-y-4">
              <p className="text-sm font-semibold">
                Share this link directly with the owner:
              </p>
              <div className="flex items-center justify-center gap-2">
                <code className="text-xs sm:text-sm bg-muted px-3 py-2 rounded-md break-all max-w-md text-left">
                  {result.invite_link}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(result.invite_link ?? "");
                    toast.success("Link copied");
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  size="lg"
                  className="bg-[#25D366] hover:bg-[#1ebe5d] text-white"
                  onClick={() =>
                    shareWhatsApp(
                      result.invite_link ?? "",
                      result.business_name ?? "",
                    )
                  }
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Share on WhatsApp
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    shareNative(
                      result.invite_link ?? "",
                      result.business_name ?? "",
                    )
                  }
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share link
                </Button>
              </div>
            </div>
          )}

          <div className="flex justify-center gap-3 pt-4">
            <Button onClick={() => setResult(null)}>
              Invite another business
            </Button>
            <Button asChild variant="outline">
              <Link to="/dashboard/referrals">View my referrals</Link>
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title="Invite a Business to Claim — Heapspark"
        description="Add a local business and invite the owner to claim it. Earn monthly cash rewards when they upgrade."
        canonical="/invite-business"
      />
      <div className="container max-w-2xl py-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">
            Invite a Business to Claim
          </h1>
          <p className="text-muted-foreground">
            Add a local business and send the owner a claim link. Earn rewards
            when they claim and upgrade.
          </p>
        </div>

        {/* Rewards explainer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card>
            <CardContent className="pt-5 text-center space-y-1">
              <TrendingUp className="w-6 h-6 text-primary mx-auto" />
              <p className="font-semibold text-sm">Rs 100–500/month</p>
              <p className="text-xs text-muted-foreground">
                When they upgrade to Spark or Blaze
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 text-center space-y-1">
              <Mail className="w-6 h-6 text-primary mx-auto" />
              <p className="font-semibold text-sm">We email the owner</p>
              <p className="text-xs text-muted-foreground">
                You just add the details
              </p>
            </CardContent>
          </Card>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Business name</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Le Jardin"
            />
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
              <Label htmlFor="phone">Business phone</Label>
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
              <Label htmlFor="website">Website (optional)</Label>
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

          {/* Owner contact section */}
          <div className="border-t pt-5 space-y-4">
            <div>
              <h3 className="font-semibold text-lg">Owner contact</h3>
              <p className="text-sm text-muted-foreground">
                We'll email the owner a link to claim this listing. You'll also
                get a shareable link to send them directly. You earn rewards
                when they claim and upgrade.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="owner_name">Owner name</Label>
                <Input
                  id="owner_name"
                  required
                  value={form.owner_name}
                  onChange={(e) =>
                    setForm({ ...form, owner_name: e.target.value })
                  }
                  placeholder="Owner's full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner_email">Owner email</Label>
                <Input
                  id="owner_email"
                  type="email"
                  required
                  value={form.owner_email}
                  onChange={(e) =>
                    setForm({ ...form, owner_email: e.target.value })
                  }
                  placeholder="owner@example.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="owner_phone">Owner phone (optional)</Label>
              <Input
                id="owner_phone"
                value={form.owner_phone}
                onChange={(e) =>
                  setForm({ ...form, owner_phone: e.target.value })
                }
                placeholder="+230 1234 5678"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={inviteMutation.isPending}
          >
            {inviteMutation.isPending ? (
              "Sending invite…"
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Add business & send invite
              </>
            )}
          </Button>
        </form>
      </div>
    </>
  );
}
