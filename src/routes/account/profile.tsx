import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import {
  User,
  Mail,
  Phone,
  MessageCircle,
  Camera,
  Star,
  Trash2,
  Pencil,
  Save,
  X,
} from "lucide-react";
import {
  getMyProfile,
  getMyReviews,
  editReview,
  removeReview,
} from "@/lib/profiles.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { getMyBusinesses } from "@/lib/directory.functions";

export const Route = createFileRoute("/account/profile")({
  head: () => ({
    meta: [
      { title: "My Profile | Heapspark" },
      {
        name: "description",
        content: "Manage your Heapspark profile and reviews.",
      },
      { property: "og:title", content: "My Profile | Heapspark" },
      {
        property: "og:description",
        content: "Manage your Heapspark profile and reviews.",
      },
    ],
  }),
  component: AccountProfilePage,
});

function AccountProfilePage() {
  const getProfile = useServerFn(getMyProfile);
  const getReviews = useServerFn(getMyReviews);
  const getBusinesses = useServerFn(getMyBusinesses);
  const router = useRouter();
  const qc = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  const { data: myReviews } = useQuery({
    queryKey: ["my-reviews"],
    queryFn: () => getReviews(),
  });

  const { data: businesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => getBusinesses(),
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? "",
    phone: profile?.phone ?? "",
    whatsapp: (profile as { whatsapp?: string | null })?.whatsapp ?? "",
  });
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    body: "",
  });

  const businessMap = (businesses ?? []).reduce(
    (acc, b) => {
      acc[b.id] = b.name;
      return acc;
    },
    {} as Record<string, string>,
  );

  async function handleSaveProfile() {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name || null,
          phone: form.phone || null,
        })
        .eq("id", profile!.id);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Profile updated");
      setEditing(false);
    } catch (e) {
      toast.error("Failed to update profile");
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadAvatar(file: File) {
    if (!profile) return;
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${profile.id}/avatar.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("business-photos")
        .upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage
        .from("business-photos")
        .getPublicUrl(path);
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: urlData.publicUrl })
        .eq("id", profile.id);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Photo updated");
    } catch (e) {
      toast.error("Failed to upload photo");
      console.error(e);
    }
  }

  async function handleChangePassword() {
    if (!profile?.email) return;
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        profile.email,
        { redirectTo: `${window.location.origin}/account/profile` },
      );
      if (error) throw error;
      toast.success("Password reset link sent to your email");
    } catch (e) {
      toast.error("Failed to send reset link");
      console.error(e);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    if (!confirm("Delete this review? This cannot be undone.")) return;
    try {
      await useServerFn(removeReview)({ data: { review_id: reviewId } });
      await qc.invalidateQueries({ queryKey: ["my-reviews"] });
      toast.success("Review deleted");
    } catch (e) {
      toast.error("Failed to delete review");
      console.error(e);
    }
  }

  function startEditReview(r: {
    id: string;
    rating: number;
    title: string;
    body: string;
  }) {
    setEditingReviewId(r.id);
    setReviewForm({ rating: r.rating, title: r.title, body: r.body });
  }

  async function saveReview(reviewId: string) {
    const fn = useServerFn(editReview);
    try {
      await fn({
        data: {
          review_id: reviewId,
          rating: reviewForm.rating,
          title: reviewForm.title,
          body: reviewForm.body,
        },
      });
      await qc.invalidateQueries({ queryKey: ["my-reviews"] });
      toast.success("Review updated");
      setEditingReviewId(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update review");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your personal details and reviews.
        </p>
      </div>

      {/* Profile card */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <div className="relative">
            <Avatar className="w-16 h-16">
              <AvatarImage src={profile?.avatar_url ?? undefined} />
              <AvatarFallback>
                <User className="w-7 h-7" />
              </AvatarFallback>
            </Avatar>
            <label className="absolute -bottom-1 -right-1 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadAvatar(f);
                }}
              />
              <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md">
                <Camera className="w-3.5 h-3.5" />
              </div>
            </label>
          </div>
          <div className="flex-1">
            <CardTitle>{profile?.full_name || "Your name"}</CardTitle>
            {profile?.email && (
              <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                <Mail className="w-3.5 h-3.5" /> {profile.email}
              </p>
            )}
          </div>
          {!editing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
            >
              <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input
                  id="full_name"
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      id="phone"
                      className="pl-9"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp</Label>
                  <div className="relative">
                    <MessageCircle className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      id="whatsapp"
                      className="pl-9"
                      value={form.whatsapp}
                      onChange={(e) =>
                        setForm({ ...form, whatsapp: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveProfile} disabled={saving}>
                  <Save className="w-4 h-4 mr-1" /> Save
                </Button>
                <Button variant="outline" onClick={() => setEditing(false)}>
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{profile?.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-muted-foreground" />
                <span>
                  {(profile as { whatsapp?: string | null })?.whatsapp || "—"}
                </span>
              </div>
            </div>
          )}
          <div className="border-t pt-4">
            <Button variant="outline" size="sm" onClick={handleChangePassword}>
              Change password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* My reviews */}
      <Card>
        <CardHeader>
          <CardTitle>My Reviews ({(myReviews ?? []).length})</CardTitle>
        </CardHeader>
        <CardContent>
          {(myReviews ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              You haven't written any reviews yet.
            </p>
          ) : (
            <div className="space-y-4">
              {(myReviews ?? []).map((r) => {
                const bName = businessMap[r.business_id] || "Business";
                return (
                  <div key={r.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to="/business/$businessSlug"
                          params={{ businessSlug: bName }}
                          search={{} as never}
                          className="font-semibold text-sm hover:underline"
                        >
                          {bName}
                        </Link>
                        <div className="flex items-center gap-1 mt-0.5">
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
                          <span className="text-xs text-muted-foreground ml-1">
                            {new Date(r.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {editingReviewId === r.id ? (
                        <Button size="sm" onClick={() => saveReview(r.id)}>
                          <Save className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEditReview(r)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteReview(r.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                    {editingReviewId === r.id ? (
                      <div className="space-y-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              onClick={() =>
                                setReviewForm({ ...reviewForm, rating: s })
                              }
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  s <= reviewForm.rating
                                    ? "fill-primary text-primary"
                                    : "text-muted-foreground/30"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <Input
                          value={reviewForm.title}
                          onChange={(e) =>
                            setReviewForm({
                              ...reviewForm,
                              title: e.target.value,
                            })
                          }
                          placeholder="Title"
                        />
                        <Textarea
                          value={reviewForm.body}
                          onChange={(e) =>
                            setReviewForm({
                              ...reviewForm,
                              body: e.target.value,
                            })
                          }
                          rows={3}
                        />
                      </div>
                    ) : (
                      <>
                        <p className="font-medium text-sm">{r.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {r.body}
                        </p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
