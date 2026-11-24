import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, FileText, Phone } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { getBusinessByInviteTokenFn } from "@/lib/invite.functions";
import { submitClaimFn } from "@/lib/community.functions";

function ClaimBusinessPage() {
  const navigate = useNavigate();
  const { user } = useAuthSession();
  const [authOpen, setAuthOpen] = useState(false);
  const params = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : "",
  );
  const token = params.get("token") ?? "";

  const [form, setForm] = useState({
    brn: "",
    doc_url: "",
    phone_to_call: "",
  });

  const { data: bizInfo } = useQuery({
    queryKey: ["invite-business", token],
    queryFn: () => getBusinessByInviteTokenFn({ data: { token } }),
    enabled: !!token,
    staleTime: 1000 * 60,
  });

  if (!token) {
    return (
      <>
        <SEOHead
          title="Claim Your Business — Heapspark"
          description="Claim your business listing on Heapspark."
          canonical="/claim-business"
        />
        <div className="container max-w-2xl py-16 text-center space-y-4">
          <h1 className="text-3xl font-bold">Claim Your Business</h1>
          <p className="text-muted-foreground">
            This claim link is invalid or has expired. Contact the person who
            invited you, or search for your business on Heapspark.
          </p>
          <Button asChild>
            <Link to="/directory">Browse businesses</Link>
          </Button>
        </div>
      </>
    );
  }

  if (!bizInfo?.ok) {
    return (
      <>
        <SEOHead
          title="Claim Your Business — Heapspark"
          description="Claim your business listing on Heapspark."
          canonical="/claim-business"
        />
        <div className="container max-w-2xl py-16 text-center space-y-4">
          <h1 className="text-3xl font-bold">Claim Your Business</h1>
          <p className="text-muted-foreground">
            We couldn't find a business for this invite link. It may have
            already been claimed or the link expired.
          </p>
          <Button asChild>
            <Link to="/directory">Browse businesses</Link>
          </Button>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <SEOHead
          title={`Claim ${bizInfo.business_name} — Heapspark`}
          description="Claim your business listing on Heapspark."
          canonical="/claim-business"
        />
        <div className="container max-w-2xl py-16 space-y-6 text-center">
          <CheckCircle2 className="w-16 h-16 text-primary mx-auto" />
          <h1 className="text-3xl font-bold">Claim {bizInfo.business_name}</h1>
          <p className="text-muted-foreground">
            Your business is on Heapspark! Sign in or create a free account to
            claim it. Once approved, you can edit everything and upgrade.
          </p>
          <div className="flex justify-center gap-3">
            <Button onClick={() => setAuthOpen(true)} size="lg">
              Sign in / Sign up to claim
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Added by the Heapspark community ·{" "}
            <Link
              to="/invite-business"
              className="text-primary hover:underline"
            >
              Invite a business
            </Link>
          </p>
          <AuthDialog
            open={authOpen}
            onOpenChange={setAuthOpen}
            defaultMode="signup"
          />
        </div>
      </>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizInfo.business_id) return;
    try {
      const res = await submitClaimFn({
        data: {
          business_id: bizInfo.business_id,
          brn: form.brn,
          doc_url: form.doc_url,
          phone_to_call: form.phone_to_call,
        },
      });
      if (res.ok) {
        toast.success(
          "Claim submitted! We'll call you to confirm, usually within 2 working days.",
        );
        navigate({ to: "/dashboard/business-profile" });
      } else {
        toast.error(res.error ?? "Failed to submit claim");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to submit claim");
    }
  };

  return (
    <>
      <SEOHead
        title={`Claim ${bizInfo.business_name} — Heapspark`}
        description="Claim your business listing on Heapspark."
        canonical="/claim-business"
      />
      <div className="container max-w-2xl py-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">
            Claim {bizInfo.business_name}
          </h1>
          <p className="text-muted-foreground">
            Verify your ownership. We'll call you to confirm, usually within 2
            working days.
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="brn">Business Registration Number (BRN)</Label>
                <Input
                  id="brn"
                  required
                  value={form.brn}
                  onChange={(e) => setForm({ ...form, brn: e.target.value })}
                  placeholder="e.g. C123456"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc_url">
                  Registration certificate or utility bill (URL)
                </Label>
                <Input
                  id="doc_url"
                  required
                  value={form.doc_url}
                  onChange={(e) =>
                    setForm({ ...form, doc_url: e.target.value })
                  }
                  placeholder="https://... (photo or PDF link)"
                />
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Upload your document to a cloud drive and paste the link here.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone_to_call">
                  Best phone number to call you on
                </Label>
                <Input
                  id="phone_to_call"
                  required
                  value={form.phone_to_call}
                  onChange={(e) =>
                    setForm({ ...form, phone_to_call: e.target.value })
                  }
                  placeholder="+230 1234 5678"
                />
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  We'll call this number to verify your ownership.
                </p>
              </div>
              <Button type="submit" className="w-full">
                Submit claim
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export const Route = createFileRoute("/claim-business")({
  head: () => ({
    meta: [
      { title: "Claim Your Business — Heapspark" },
      {
        name: "description",
        content: "Claim your business listing on Heapspark.",
      },
      { property: "og:title", content: "Claim Your Business — Heapspark" },
      {
        property: "og:description",
        content: "Claim your business listing on Heapspark.",
      },
    ],
  }),
  component: ClaimBusinessPage,
});
