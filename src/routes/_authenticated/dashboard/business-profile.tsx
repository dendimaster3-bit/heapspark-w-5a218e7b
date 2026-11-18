import { useState, useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyBusinesses } from "@/lib/directory.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { supabase } from "@/integrations/supabase/client";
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
import { toast } from "sonner";
import { DISTRICTS, localityName } from "@/data/directory";
import { useCategories } from "@/hooks/use-directory-data";
import { Link } from "@/lib/router-compat";
import { Store, Plus, Tag, Copy, ImagePlus, X } from "lucide-react";

export const Route = createFileRoute(
  "/_authenticated/dashboard/business-profile",
)({
  component: BusinessProfileEditor,
});

function BusinessProfileEditor() {
  const queryClient = useQueryClient();
  const fetchMine = useServerFn(getMyBusinesses);
  const { user } = useAuthSession();

  const { data: categoriesData } = useCategories();
  const CATEGORIES = categoriesData ?? [];

  const { data: list, isLoading } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchMine(),
  });

  const business = list?.[0]; // Edit first owned business

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [googleReviewLink, setGoogleReviewLink] = useState("");
  const [promoOffer, setPromoOffer] = useState("");
  const [district, setDistrict] = useState("");
  const [locality, setLocality] = useState("");
  const [category, setCategory] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [saving, setBusy] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (business) {
      setName(business.name || "");
      setDescription(business.description || "");
      setAddress(business.address || "");
      setPhone(business.phone || "");
      setWhatsapp(business.whatsapp || "");
      setEmail(business.email || "");
      setWebsite(business.website || "");
      setGoogleReviewLink(business.google_review_link || "");
      setPromoOffer(business.promo_offer || "");
      setDistrict(business.district_slug || "");
      setLocality(business.locality_slug || "");
      setCategory(business.category_slug || "");
      setLogo(business.logo || null);
    }
  }, [business]);

  const handleLogoUpload = async (file: File) => {
    if (!business || !user) return;
    setLogoUploading(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${user.id}/logo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { data: uploadRes, error: uploadErr } = await supabase.storage
        .from("business-photos")
        .upload(path, file);
      if (uploadErr) throw uploadErr;
      const { data: pub } = supabase.storage
        .from("business-photos")
        .getPublicUrl(uploadRes.path);
      if (pub?.publicUrl) {
        setLogo(pub.publicUrl);
        toast.success("Logo uploaded. Save changes to apply.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Logo upload failed.");
    } finally {
      setLogoUploading(false);
    }
  };

  const activeDistrict = DISTRICTS.find((d) => d.slug === district);

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!business) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Store className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-xl font-bold mb-1">No business profile found</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            You don't have a business listed on Heapspark yet. Create one to get
            started.
          </p>
          <Button asChild>
            <Link to="/for-businesses">
              <Plus className="w-4 h-4 mr-2" /> List Your Business
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase
        .from("businesses")
        .update({
          name,
          description: description || null,
          address: address || null,
          phone: phone || null,
          whatsapp: whatsapp || null,
          email: email || null,
          website: website || null,
          google_review_link: googleReviewLink || null,
          promo_offer: promoOffer || null,
          district_slug: district,
          locality_slug: locality,
          category_slug: category,
          logo: logo || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", business.id);

      if (error) throw error;

      toast.success("Business profile updated!");
      queryClient.invalidateQueries({ queryKey: ["my-businesses"] });
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
      queryClient.invalidateQueries({ queryKey: ["business", business.slug] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update.";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Edit Business Profile</h1>
          <p className="text-sm text-muted-foreground">
            Changes to your live business profile appear immediately.
          </p>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
            business.status === "active"
              ? "bg-emerald-500/10 text-emerald-600"
              : "bg-amber-500/10 text-amber-600"
          }`}
        >
          Status: {business.status}
        </span>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Business Name *</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Business logo upload */}
            <div className="space-y-2">
              <Label>Business Logo</Label>
              <div className="flex items-center gap-4">
                {logo ? (
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden border bg-muted shrink-0">
                    <img
                      src={logo}
                      alt="Business logo"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setLogo(null)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                      aria-label="Remove logo"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/40 shrink-0">
                    <ImagePlus className="w-7 h-7 text-muted-foreground/50" />
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleLogoUpload(file);
                      e.target.value = "";
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={logoUploading}
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {logoUploading
                      ? "Uploading…"
                      : logo
                        ? "Change logo"
                        : "Upload logo"}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Square image, shown on your profile and in directory cards.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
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

              <div className="space-y-2">
                <Label>District *</Label>
                <Select
                  value={district}
                  onValueChange={(v) => {
                    setDistrict(v);
                    setLocality("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="District" />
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
              <Label>Locality *</Label>
              <Select
                value={locality}
                onValueChange={setLocality}
                disabled={!activeDistrict}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Locality" />
                </SelectTrigger>
                <SelectContent>
                  {activeDistrict?.localities.map((l) => (
                    <SelectItem key={l} value={l}>
                      {localityName(activeDistrict.slug, l)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-address">Address</Label>
              <Input
                id="edit-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-whatsapp">WhatsApp</Label>
                <Input
                  id="edit-whatsapp"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-website">Website</Label>
                <Input
                  id="edit-website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-google">Google Review Link</Label>
              <Input
                id="edit-google"
                value={googleReviewLink}
                onChange={(e) => setGoogleReviewLink(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-desc">Description</Label>
              <Textarea
                id="edit-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-promo">Special Offer / Promotion</Label>
              <Input
                id="edit-promo"
                value={promoOffer}
                onChange={(e) => setPromoOffer(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Stand code — admin-set 5-character code to recognise the stand */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">Review Stand Code</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            This 5-character code is printed on your physical review stand so
            Heapspark can match it to your business. It is set by an admin —
            contact us if it needs changing.
          </p>
          <div className="flex items-center gap-3">
            <div className="rounded-lg border bg-muted px-4 py-3">
              <span className="text-2xl font-bold tracking-[0.4em] text-foreground">
                {business.stand_code || "— — — — —"}
              </span>
            </div>
            {business.stand_code && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const code = business.stand_code ?? "";
                  if (code) navigator.clipboard?.writeText(code);
                  toast.success("Stand code copied.");
                }}
              >
                <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
