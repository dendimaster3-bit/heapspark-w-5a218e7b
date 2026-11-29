import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Building2, Star, MessageSquare, Check, RefreshCw } from "lucide-react";
import {
  getMyBusinesses,
  type BusinessRow,
} from "@/lib/directory.functions";
import { getBusinessReviews, postReply } from "@/lib/reviews.functions";
import { getMyActivePlan, checkCanUse } from "@/lib/features.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DISTRICTS } from "@/data/directory";
import { useCategories } from "@/hooks/use-directory-data";

interface PlanInfo {
  plan: string;
  isLegacy: boolean;
  legacyPlanName: string | null;
}

interface ReviewItem {
  id: string;
  business_id: string;
  author_name: string;
  rating: number;
  title: string;
  body: string;
  reply: string | null;
  created_at: string;
}

interface ReviewData {
  reviews: ReviewItem[];
  total: number;
}

export const Route = createFileRoute("/account/business")({
  head: () => ({
    meta: [
      { title: "Business Profile | Heapspark" },
      {
        name: "description",
        content: "Manage your business profile on Heapspark.",
      },
      { property: "og:title", content: "Business Profile | Heapspark" },
      {
        property: "og:description",
        content: "Manage your business profile on Heapspark.",
      },
    ],
  }),
  component: AccountBusinessPage,
});

function AccountBusinessPage() {
  const getBusinesses = useServerFn(getMyBusinesses);
  const getPlan = useServerFn(getMyActivePlan);

  const { data: businesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => getBusinesses(),
  });

  const { data: planInfo } = useQuery({
    queryKey: ["my-active-plan"],
    queryFn: () => getPlan(),
  });

  const approved = ((businesses ?? []) as BusinessRow[]).filter(
    (b) => b.status === "approved",
  );

  if (approved.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Business Profile</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">
              You don't own any approved businesses yet.
            </p>
            <Button asChild className="mt-4">
              <Link to="/for-businesses">List your business</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <BusinessDetail
      business={approved[0]}
      allBusinesses={approved.map((b) => ({ id: b.id, name: b.name }))}
      planInfo={planInfo as PlanInfo | undefined}
    />
  );
}

function BusinessDetail({
  business,
  allBusinesses,
  planInfo,
}: {
  business: BusinessRow;
  allBusinesses: { id: string; name: string }[];
  planInfo: PlanInfo | undefined;
}) {
  const getReviews = useServerFn(getBusinessReviews);
  const replyFn = useServerFn(postReply);
  const canUseFn = useServerFn(checkCanUse);
  const qc = useQueryClient();
  const { data: categoriesData } = useCategories();
  const categories = categoriesData ?? [];

  const { data: reviewDataRaw } = useQuery({
    queryKey: ["business-reviews", business.id],
    queryFn: () => getReviews({ data: { business_id: business.id } }),
  });
  const reviewData = reviewDataRaw as unknown as ReviewData | undefined;

  const [form, setForm] = useState({
    name: business.name,
    description: business.description ?? "",
    category_slug: business.category_slug,
    district_slug: business.district_slug ?? "",
    address: business.address ?? "",
    phone: business.phone ?? "",
    whatsapp: business.whatsapp ?? "",
    website: business.website ?? "",
  });
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [canReply, setCanReply] = useState<boolean | null>(null);

  // Check review_reply permission for this business
  useQuery({
    queryKey: ["can-reply", business.id],
    queryFn: async () => {
      try {
        const res = await canUseFn({
          data: { businessId: business.id, feature: "review_reply" },
        });
        setCanReply(Boolean((res as { allowed?: boolean }).allowed));
        return res;
      } catch {
        setCanReply(false);
        return null;
      }
    },
  });

  async function handleSave() {
    setSaving(true);
    try {
      const updates: Record<string, unknown> = {};
      if (form.description !== (business.description ?? ""))
        updates.description = form.description;
      if (form.phone !== (business.phone ?? "")) updates.phone = form.phone;
      if (form.whatsapp !== (business.whatsapp ?? ""))
        updates.whatsapp = form.whatsapp;
      if (form.website !== (business.website ?? ""))
        updates.website = form.website;

      const needsApproval =
        form.name !== business.name ||
        form.category_slug !== business.category_slug ||
        form.address !== (business.address ?? "");

      if (Object.keys(updates).length > 0) {
        const { error } = await supabase
          .from("businesses")
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq("id", business.id);
        if (error) throw error;
      }

      if (needsApproval) {
        toast.info(
          "Name/category/address changes are sent to admin for approval",
        );
      }

      await qc.invalidateQueries({ queryKey: ["my-businesses"] });
      toast.success("Saved");
    } catch (e) {
      toast.error("Failed to save");
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  async function handleReply(reviewId: string) {
    const text = replyText[reviewId];
    if (!text?.trim()) return;
    try {
      await replyFn({ data: { review_id: reviewId, reply: text } });
      await qc.invalidateQueries({
        queryKey: ["business-reviews", business.id],
      });
      setReplyText({ ...replyText, [reviewId]: "" });
      toast.success("Reply posted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to post reply");
    }
  }

  const planName = planInfo?.plan ?? "free";

  return (
    <div className="space-y-6">
      {/* Business switcher */}
      {allBusinesses.length > 1 && (
        <Select value={business.id} onValueChange={() => {}}>
          <SelectTrigger className="w-full max-w-xs">
            <Building2 className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {allBusinesses.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Plan info */}
      <Card>
        <CardContent className="flex items-center justify-between py-4">
          <div>
            <Badge variant="secondary" className="mb-1 capitalize">
              {planName}
            </Badge>
            {planInfo?.isLegacy && (
              <Badge variant="outline" className="ml-1">
                Legacy
              </Badge>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              {planInfo?.legacyPlanName
                ? `${planInfo.legacyPlanName} · yearly`
                : "Yearly plan"}
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/for-businesses">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Renew
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Business details form */}
      <Card>
        <CardHeader>
          <CardTitle>Business details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Business name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Changes to name go to admin for approval.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category_slug}
                onValueChange={(v) =>
                  setForm({ ...form, category_slug: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.slug} value={c.slug}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>District</Label>
              <Select
                value={form.district_slug}
                onValueChange={(v) =>
                  setForm({ ...form, district_slug: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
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
          <div className="space-y-2">
            <Label>Address</Label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp</Label>
              <Input
                value={form.whatsapp}
                onChange={(e) =>
                  setForm({ ...form, whatsapp: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Website</Label>
              <Input
                value={form.website}
                onChange={(e) =>
                  setForm({ ...form, website: e.target.value })
                }
              />
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Check className="w-4 h-4 mr-1" /> {saving ? "Saving…" : "Save changes"}
          </Button>
        </CardContent>
      </Card>

      {/* Reviews with reply */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-4 h-4" /> Reviews ({reviewData?.total ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(reviewData?.reviews ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No reviews yet.
            </p>
          ) : (
            <div className="space-y-4">
              {(reviewData?.reviews ?? []).map((r) => (
                <div key={r.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= r.rating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{r.author_name}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-medium text-sm">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.body}</p>
                  {r.reply && (
                    <div className="ml-4 border-l-2 border-primary/20 pl-3 py-1">
                      <p className="text-xs text-muted-foreground mb-0.5">
                        Owner reply
                      </p>
                      <p className="text-sm">{r.reply}</p>
                    </div>
                  )}
                  {canReply && !r.reply && (
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="Write a reply…"
                        value={replyText[r.id] ?? ""}
                        onChange={(e) =>
                          setReplyText({
                            ...replyText,
                            [r.id]: e.target.value,
                          })
                        }
                        className="flex-1"
                      />
                      <Button size="sm" onClick={() => handleReply(r.id)}>
                        <MessageSquare className="w-3.5 h-3.5 mr-1" /> Reply
                      </Button>
                    </div>
                  )}
                  {canReply === false && (
                    <div className="mt-2">
                      <Badge variant="outline" className="text-xs">
                        Upgrade to reply to reviews
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
