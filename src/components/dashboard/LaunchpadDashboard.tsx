/**
 * Business mode > Launchpad — submit a launch, see launches linked to the
 * user's businesses, and the payment flow (fee from settings.launch_rs).
 */
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Rocket, Plus, ExternalLink, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  getOwnerLaunches,
  createLaunchFn,
  type OwnerLaunch,
} from "@/lib/launch.functions";
import { getMyBusinesses } from "@/lib/directory.functions";
import {
  LAUNCH_STATUS_LABELS,
  LAUNCH_STATUS_COLORS,
} from "@/lib/launch.shared";
import { useAuthSession } from "@/hooks/use-auth-session";
import { toast } from "sonner";

export function LaunchpadDashboard() {
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchLaunches = useServerFn(getOwnerLaunches);
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const createLaunch = useServerFn(createLaunchFn);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [logo, setLogo] = useState("");
  const [launchDate, setLaunchDate] = useState("");
  const [businessId, setBusinessId] = useState<string>("none");
  const [contactEmail, setContactEmail] = useState("");
  const [contactWhatsapp, setContactWhatsapp] = useState("");

  const { data: launches, isLoading } = useQuery({
    queryKey: ["owner-launches"],
    queryFn: () => fetchLaunches(),
    staleTime: 1000 * 30,
  });

  const { data: businesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchBusinesses(),
    staleTime: 1000 * 60,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error("Please sign in first.");
      if (!name.trim() || !tagline.trim() || !description.trim() || !launchDate)
        throw new Error("Please fill in all required fields.");
      return createLaunch({
        data: {
          name: name.trim(),
          tagline: tagline.trim(),
          description: description.trim(),
          url: url.trim() || undefined,
          logo: logo.trim() || undefined,
          launch_date: launchDate,
          business_id: businessId !== "none" ? businessId : null,
          contact_email: contactEmail.trim() || null,
          contact_whatsapp: contactWhatsapp.trim() || null,
        },
      });
    },
    onSuccess: (res) => {
      toast.success("Launch created! Redirecting to payment…");
      queryClient.invalidateQueries({ queryKey: ["owner-launches"] });
      setOpen(false);
      setName("");
      setTagline("");
      setDescription("");
      setUrl("");
      setLogo("");
      setLaunchDate("");
      setBusinessId("none");
      setContactEmail("");
      setContactWhatsapp("");
      if (res.requiresPayment && res.paymentId && res.callbackToken) {
        localStorage.setItem(
          "vibe.pending_payment.v1",
          JSON.stringify({
            paymentId: res.paymentId,
            token: res.callbackToken,
          }),
        );
        window.location.href = "/checkout";
      } else {
        toast.success("Launch submitted — pending review.");
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = (launches ?? []) as OwnerLaunch[];
  const bizList = (businesses ?? []) as {
    id: string;
    name: string;
    slug: string;
  }[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Rocket className="w-6 h-6 text-primary" /> Launchpad
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Launch new products and services on the Heapspark Launchpad.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Submit a launch
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <DashboardEmptyState
          title="No launches yet"
          description="Submit your first product launch to appear on the Heapspark Launchpad."
          ctaLabel="Submit a launch"
          ctaTo="/dashboard/launchpad"
        />
      ) : (
        <div className="grid gap-4">
          {list.map((launch) => (
            <Card key={launch.id}>
              <CardContent className="p-5 flex items-center gap-4">
                {launch.logo ? (
                  <img
                    src={launch.logo}
                    alt={launch.name}
                    className="w-12 h-12 rounded-lg object-cover bg-muted shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                    {launch.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold truncate">{launch.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        LAUNCH_STATUS_COLORS[launch.status] ??
                        "bg-muted text-muted-foreground"
                      }`}
                    >
                      {LAUNCH_STATUS_LABELS[launch.status] ?? launch.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {launch.tagline}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(launch.launch_date).toLocaleDateString("en-MU", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · <ArrowUp className="w-3 h-3 inline" />{" "}
                    {launch.upvote_count} upvotes
                  </p>
                </div>
                {["live", "scheduled", "archived"].includes(launch.status) && (
                  <Button asChild variant="ghost" size="sm">
                    <Link to={`/launchpad/${launch.slug}`} target="_blank">
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submit a launch</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="launch-name">Product name *</Label>
              <Input
                id="launch-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={120}
              />
            </div>
            <div>
              <Label htmlFor="launch-tagline">Tagline * (max 60 chars)</Label>
              <Input
                id="launch-tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                maxLength={60}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {tagline.length}/60
              </p>
            </div>
            <div>
              <Label htmlFor="launch-desc">Description *</Label>
              <Textarea
                id="launch-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={5000}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="launch-url">Website URL</Label>
                <Input
                  id="launch-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://…"
                />
              </div>
              <div>
                <Label htmlFor="launch-logo">Logo URL</Label>
                <Input
                  id="launch-logo"
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  placeholder="https://…"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="launch-date">Launch date *</Label>
                <Input
                  id="launch-date"
                  type="date"
                  value={launchDate}
                  onChange={(e) => setLaunchDate(e.target.value)}
                />
              </div>
              <div>
                <Label>Linked business (optional)</Label>
                <Select value={businessId} onValueChange={setBusinessId}>
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {bizList.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-lg border border-border/60 p-3 space-y-3 bg-muted/20">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Contact information (shown on launch page)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="launch-email">Contact email</Label>
                  <Input
                    id="launch-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g. hello@product.com"
                  />
                </div>
                <div>
                  <Label htmlFor="launch-wa">WhatsApp number</Label>
                  <Input
                    id="launch-wa"
                    type="tel"
                    value={contactWhatsapp}
                    onChange={(e) => setContactWhatsapp(e.target.value)}
                    placeholder="e.g. +230 5123 4567"
                  />
                </div>
              </div>
            </div>
            <Button
              className="w-full"
              disabled={createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending
                ? "Submitting…"
                : "Submit & pay launch fee"}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              A one-time launch fee applies (Rs 500). You'll be redirected to
              payment after submitting.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
