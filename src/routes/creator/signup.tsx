import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SEOHead } from "@/components/SEOHead";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { createCreatorProfile } from "@/lib/creator.functions";
import { DISTRICTS } from "@/data/directory";

const NICHES = [
  "food",
  "beauty",
  "lifestyle",
  "travel",
  "tech",
  "family",
  "sport",
  "comedy",
  "other",
];
const PLATFORMS = ["instagram", "facebook", "tiktok", "youtube"];
const LANGUAGES = ["Kreol", "French", "English"];

export const Route = createFileRoute("/creator/signup")({
  head: () => ({
    meta: [
      { title: "Join as a creator — Heapspark Creators" },
      {
        name: "description",
        content:
          "Sign up as a Heapspark creator and get paid to create content for local businesses.",
      },
    ],
  }),
  component: CreatorSignUp,
});

function CreatorSignUp() {
  const { user, loading } = useAuthSession();
  const navigate = useNavigate();
  const createProfile = useServerFn(createCreatorProfile);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    date_of_birth: "",
    phone: "",
    niche: "food",
    district_slug: "",
    languages: [] as string[],
    portfolio_links: [] as string[],
    accepted_terms: false,
  });
  const [social, setSocial] = useState<Record<string, string>>({});
  const [followers, setFollowers] = useState<Record<string, string>>({});
  const [portfolioInput, setPortfolioInput] = useState("");

  const [showAuth, setShowAuth] = useState(false);

  if (loading) return null;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <SEOHead
          title="Join as a creator — Heapspark Creators"
          description="Sign up as a Heapspark creator and get paid to create content for local businesses."
        />
        <h1 className="text-2xl font-bold">Sign in to join</h1>
        <p className="mt-2 text-muted-foreground">
          You need a Heapspark account to become a creator.
        </p>
        <Button className="mt-4" onClick={() => setShowAuth(true)}>
          Sign in / Sign up
        </Button>
        <AuthDialog
          open={showAuth}
          onOpenChange={setShowAuth}
          defaultMode="signup"
        />
      </div>
    );
  }

  const toggleLang = (l: string) => {
    setForm((f) => ({
      ...f,
      languages: f.languages.includes(l)
        ? f.languages.filter((x) => x !== l)
        : [...f.languages, l],
    }));
  };

  const addPortfolio = () => {
    if (portfolioInput && form.portfolio_links.length < 6) {
      try {
        new URL(portfolioInput);
        setForm((f) => ({
          ...f,
          portfolio_links: [...f.portfolio_links, portfolioInput],
        }));
        setPortfolioInput("");
      } catch {
        toast.error("Enter a valid URL");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const followerCounts: Record<string, number> = {};
      for (const [k, v] of Object.entries(followers)) {
        followerCounts[k] = Number(v) || 0;
      }
      await createProfile({
        data: {
          display_name: form.display_name,
          date_of_birth: form.date_of_birth,
          phone: form.phone || undefined,
          social_handles: social,
          follower_counts: followerCounts,
          niche: form.niche,
          district_slug: form.district_slug || undefined,
          languages: form.languages,
          portfolio_links: form.portfolio_links,
          accepted_terms: form.accepted_terms,
        },
      });
      toast.success("Welcome to Heapspark Creators!");
      navigate({ to: "/dashboard/creator" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to sign up");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Join as a creator — Heapspark Creators"
        description="Sign up as a Heapspark creator and get paid to create content for local businesses."
      />
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Link to="/creator" className="text-sm text-primary hover:underline">
          ← Back to creators
        </Link>
        <h1 className="mt-4 text-3xl font-bold">Join as a creator</h1>
        <p className="mt-2 text-muted-foreground">
          Active immediately. Free to join. You must be 18 or over.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Display name *</Label>
              <Input
                required
                value={form.display_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, display_name: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Date of birth *</Label>
              <Input
                required
                type="date"
                value={form.date_of_birth}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date_of_birth: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Phone / WhatsApp</Label>
              <Input
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Niche *</Label>
              <select
                className="w-full rounded-md border border-border bg-background px-3 py-2"
                value={form.niche}
                onChange={(e) =>
                  setForm((f) => ({ ...f, niche: e.target.value }))
                }
              >
                {NICHES.map((n) => (
                  <option key={n} value={n}>
                    {n.charAt(0).toUpperCase() + n.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label>District</Label>
            <select
              className="w-full rounded-md border border-border bg-background px-3 py-2"
              value={form.district_slug}
              onChange={(e) =>
                setForm((f) => ({ ...f, district_slug: e.target.value }))
              }
            >
              <option value="">Select district</option>
              {DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Languages</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => toggleLang(l)}
                  className={`rounded-full border px-4 py-1.5 text-sm ${
                    form.languages.includes(l)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Social handles & follower counts</Label>
            <p className="text-xs text-muted-foreground">
              Add your handle and follower count per platform. You'll upload a
              screenshot as proof after sign-up.
            </p>
            <div className="mt-3 space-y-3">
              {PLATFORMS.map((p) => (
                <div key={p} className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder={`${p} @handle`}
                    value={social[p] ?? ""}
                    onChange={(e) =>
                      setSocial((s) => ({ ...s, [p]: e.target.value }))
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Followers"
                    value={followers[p] ?? ""}
                    onChange={(e) =>
                      setFollowers((s) => ({ ...s, [p]: e.target.value }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label>Portfolio links (up to 6)</Label>
            <div className="mt-2 flex gap-2">
              <Input
                placeholder="https://..."
                value={portfolioInput}
                onChange={(e) => setPortfolioInput(e.target.value)}
              />
              <Button type="button" variant="outline" onClick={addPortfolio}>
                Add
              </Button>
            </div>
            {form.portfolio_links.length > 0 && (
              <ul className="mt-2 space-y-1">
                {form.portfolio_links.map((l, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <a
                      href={l}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline truncate"
                    >
                      {l}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          portfolio_links: f.portfolio_links.filter(
                            (_, j) => j !== i,
                          ),
                        }))
                      }
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={form.accepted_terms}
              onChange={(e) =>
                setForm((f) => ({ ...f, accepted_terms: e.target.checked }))
              }
              className="mt-1"
            />
            <span className="text-sm text-muted-foreground">
              I accept the{" "}
              <Link
                to="/creator/terms"
                className="text-primary hover:underline"
              >
                creator terms
              </Link>
              , confirm I am 18 or over, and agree to disclose paid content and
              grant content rights to Heapspark and the funding business.
            </span>
          </label>

          <Button
            type="submit"
            disabled={submitting || !form.accepted_terms}
            className="w-full"
          >
            {submitting ? "Creating..." : "Join as a creator"}
          </Button>
        </form>
      </div>
    </div>
  );
}
