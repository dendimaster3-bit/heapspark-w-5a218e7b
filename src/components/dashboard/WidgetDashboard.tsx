import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Code2, Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { getMyBusinesses } from "@/lib/directory.functions";
import {
  getOwnerWidgetSettings,
  saveOwnerWidgetSettings,
  type WidgetSettingsRow,
} from "@/lib/widget.functions";
import { toast } from "sonner";

const TAB_LABELS: Record<string, string> = {
  report_issue: "Report issue",
  request_feature: "Request feature",
  share_feedback: "Share feedback",
  leave_review: "Leave review",
};

const ALL_TABS = [
  "report_issue",
  "request_feature",
  "share_feedback",
  "leave_review",
];

export function WidgetDashboard() {
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const fetchSettings = useServerFn(getOwnerWidgetSettings);
  const saveSettings = useServerFn(saveOwnerWidgetSettings);
  const queryClient = useQueryClient();

  const { data: businesses = [] } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchBusinesses(),
    staleTime: 1000 * 60,
  });

  const [selectedId, setSelectedId] = useState<string>("");
  const businessId =
    selectedId || (businesses[0] as { id: string } | undefined)?.id || "";
  const [copied, setCopied] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["widget-settings", businessId],
    queryFn: () => fetchSettings({ data: { business_id: businessId } }),
    enabled: !!businessId,
    staleTime: 1000 * 30,
  });

  const saveMutation = useMutation({
    mutationFn: (patch: Partial<WidgetSettingsRow>) =>
      saveSettings({ data: { business_id: businessId, ...patch } }),
    onSuccess: () => {
      toast.success("Widget settings saved.");
      queryClient.invalidateQueries({
        queryKey: ["widget-settings", businessId],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (businesses.length === 0) {
    return (
      <DashboardEmptyState
        title="No business to configure"
        description="List a business first, then come back to set up its feedback widget."
        ctaLabel="List your business"
        ctaTo="/for-businesses"
      />
    );
  }

  const snippet = settings
    ? `<script src="https://heapspark.com/widget.js" data-key="${settings.public_key}" async></script>`
    : "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Code2 className="w-5 h-5 text-primary" /> Feedback widget
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Embed a Feedbask-style feedback widget on your website. Configure
          tabs, position, accent and allowed domains.
        </p>
      </div>

      {businesses.length > 1 && (
        <div className="max-w-xs">
          <Label className="text-xs">Business</Label>
          <Select value={businessId} onValueChange={setSelectedId}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select business" />
            </SelectTrigger>
            <SelectContent>
              {businesses.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : settings ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Config */}
          <Card className="border shadow-none">
            <CardContent className="p-5 space-y-5">
              <h2 className="font-semibold">Configuration</h2>

              <div className="flex items-center justify-between">
                <Label htmlFor="enabled" className="text-sm">
                  Widget enabled
                </Label>
                <Switch
                  id="enabled"
                  checked={settings.enabled}
                  onCheckedChange={(v) => saveMutation.mutate({ enabled: v })}
                />
              </div>

              <div>
                <Label className="text-xs">Tabs</Label>
                <div className="mt-2 space-y-2">
                  {ALL_TABS.map((tab) => {
                    const checked = settings.tabs?.includes(tab as never);
                    return (
                      <div
                        key={tab}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm">{TAB_LABELS[tab]}</span>
                        <Switch
                          checked={!!checked}
                          onCheckedChange={(v) => {
                            const next = v
                              ? [...(settings.tabs || []), tab as never]
                              : (settings.tabs || []).filter((t) => t !== tab);
                            saveMutation.mutate({ tabs: next as never });
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  Tabs available depend on your plan. Free = Leave review only;
                  Basic = Leave review + Share feedback; Pro/Premium = all four.
                </p>
              </div>

              <div>
                <Label className="text-xs">Button position</Label>
                <Select
                  value={settings.position}
                  onValueChange={(v) => saveMutation.mutate({ position: v })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bottom-right">Bottom right</SelectItem>
                    <SelectItem value="bottom-left">Bottom left</SelectItem>
                    <SelectItem value="top-right">Top right</SelectItem>
                    <SelectItem value="top-left">Top left</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs" htmlFor="label">
                  Button label
                </Label>
                <Input
                  id="label"
                  defaultValue={settings.label || "Feedback"}
                  maxLength={40}
                  className="mt-1"
                  placeholder="Feedback"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="mt-1 text-xs"
                  onClick={() =>
                    saveMutation.mutate({
                      label:
                        (document.getElementById("label") as HTMLInputElement)
                          ?.value || "Feedback",
                    })
                  }
                >
                  Save label
                </Button>
              </div>

              <div>
                <Label className="text-xs" htmlFor="accent">
                  Accent colour (hex, optional)
                </Label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    id="accent"
                    defaultValue={settings.accent || ""}
                    placeholder="#fc6602"
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    onClick={() =>
                      saveMutation.mutate({
                        accent:
                          (
                            document.getElementById(
                              "accent",
                            ) as HTMLInputElement
                          )?.value || null,
                      })
                    }
                  >
                    Set
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Show "Powered by Heapspark"</Label>
                  <p className="text-[11px] text-muted-foreground">
                    Removable on Pro/Premium only.
                  </p>
                </div>
                <Switch
                  checked={settings.show_branding}
                  onCheckedChange={(v) =>
                    saveMutation.mutate({ show_branding: v })
                  }
                />
              </div>

              <div>
                <Label className="text-xs" htmlFor="domains">
                  Allowed domains (one per line)
                </Label>
                <textarea
                  id="domains"
                  defaultValue={(settings.allowed_domains || []).join("\n")}
                  rows={4}
                  placeholder="example.com"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="mt-1 text-xs"
                  onClick={() => {
                    const raw =
                      (
                        document.getElementById(
                          "domains",
                        ) as HTMLTextAreaElement
                      )?.value || "";
                    const domains = raw
                      .split("\n")
                      .map((d) => d.trim())
                      .filter(Boolean);
                    saveMutation.mutate({ allowed_domains: domains });
                  }}
                >
                  Save domains
                </Button>
                <p className="text-[11px] text-muted-foreground mt-1">
                  heapspark.com is always allowed. Free = 0 domains (profile
                  only); Basic = 1; Pro/Premium = up to 5.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Snippet + preview */}
          <div className="space-y-6">
            <Card className="border shadow-none">
              <CardContent className="p-5 space-y-3">
                <h2 className="font-semibold">Embed snippet</h2>
                <p className="text-xs text-muted-foreground">
                  Paste this before the closing {"</body>"} tag on your website.
                </p>
                <div className="relative">
                  <pre className="text-xs bg-muted rounded-lg p-3 pr-10 overflow-x-auto font-mono whitespace-pre-wrap break-all">
                    {snippet}
                  </pre>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 h-7 w-7"
                    onClick={() => {
                      navigator.clipboard?.writeText(snippet);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border shadow-none">
              <CardContent className="p-5 space-y-3">
                <h2 className="font-semibold">Live preview</h2>
                <p className="text-xs text-muted-foreground">
                  This is how the widget appears on your site. The floating
                  button is shown bottom-right.
                </p>
                <div className="relative h-64 rounded-lg border bg-muted/30 overflow-hidden">
                  <div className="absolute inset-0 p-4 text-xs text-muted-foreground">
                    <p>Your website content…</p>
                  </div>
                  <div
                    className="absolute bottom-4 right-4 h-11 px-5 rounded-full flex items-center justify-center gap-2 text-white shadow-lg font-semibold text-sm select-none"
                    style={{ backgroundColor: settings.accent || "#fc6602" }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>{settings.label || "Feedback"}</span>
                  </div>
                </div>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                >
                  <a
                    href={`/business/${(businesses.find((b) => b.id === businessId) as { slug?: string } | undefined)?.slug || ""}/roadmap`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> View public
                    roadmap
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <DashboardEmptyState
          title="No widget configured"
          description="A widget settings row is auto-created for every business. If you don't see it, try refreshing."
        />
      )}
    </div>
  );
}
