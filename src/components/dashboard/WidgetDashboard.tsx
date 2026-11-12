import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Code2,
  Copy,
  Check,
  ExternalLink,
  Play,
  X,
  ListChecks,
} from "lucide-react";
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
  getWidgetEmbedStatus,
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

const PRESET_ACCENTS = [
  { name: "Orange", value: "#fc6602" },
  { name: "Blue", value: "#2563eb" },
  { name: "Green", value: "#16a34a" },
  { name: "Purple", value: "#7c3aed" },
];

export function WidgetDashboard() {
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const fetchSettings = useServerFn(getOwnerWidgetSettings);
  const saveSettings = useServerFn(saveOwnerWidgetSettings);
  const fetchEmbedStatus = useServerFn(getWidgetEmbedStatus);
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
  const [previewActive, setPreviewActive] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["widget-settings", businessId],
    queryFn: () => fetchSettings({ data: { business_id: businessId } }),
    enabled: !!businessId,
    staleTime: 1000 * 30,
  });

  const { data: embedStatus } = useQuery({
    queryKey: ["widget-embed-status", businessId],
    queryFn: () => fetchEmbedStatus({ data: { business_id: businessId } }),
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

  function startPreview() {
    if (!settings?.public_key) return;
    // Remove any previous preview instance
    document
      .querySelectorAll(".hs-widget-btn, .hs-widget-panel")
      .forEach((n) => n.remove());
    const old = document.getElementById("hs-widget-preview-script");
    if (old) old.remove();

    const s = document.createElement("script");
    s.id = "hs-widget-preview-script";
    s.src = "/widget.js";
    s.setAttribute("data-key", settings.public_key);
    s.async = true;
    document.body.appendChild(s);
    setPreviewActive(true);
    toast.success(
      "Widget loaded — use the floating button on this page to test submissions.",
    );
  }

  function stopPreview() {
    document
      .querySelectorAll(".hs-widget-btn, .hs-widget-panel")
      .forEach((n) => n.remove());
    const old = document.getElementById("hs-widget-preview-script");
    if (old) old.remove();
    setPreviewActive(false);
    toast.info("Preview closed.");
  }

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

  const checklist = [
    {
      label: "Snippet ready to install",
      done: !!embedStatus?.snippet_ready,
      hint: "Widget is enabled and has a public key.",
    },
    {
      label: "Config endpoint reachable",
      done: !!embedStatus?.config_reachable,
      hint: "heapspark.com/widget.js can load your widget's configuration.",
    },
    {
      label: "Receiving submissions",
      done: !!embedStatus?.has_submissions,
      hint: embedStatus?.has_submissions
        ? `${embedStatus.submissions_count} submission${embedStatus.submissions_count === 1 ? "" : "s"} received.`
        : "No submissions yet — install the snippet on your site or use Preview widget.",
    },
  ];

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
                <Label className="text-xs">Preset accent colours</Label>
                <div className="flex items-center gap-2 mt-2">
                  {PRESET_ACCENTS.map((c) => {
                    const active =
                      (settings.accent || "#fc6602").toLowerCase() ===
                      c.value.toLowerCase();
                    return (
                      <button
                        key={c.value}
                        type="button"
                        title={c.name}
                        aria-label={`${c.name} accent`}
                        onClick={() => saveMutation.mutate({ accent: c.value })}
                        className={
                          "h-8 w-8 rounded-full border-2 transition-transform " +
                          (active
                            ? "border-foreground scale-110"
                            : "border-transparent hover:scale-105")
                        }
                        style={{ backgroundColor: c.value }}
                      />
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Click a swatch to apply it instantly.
                </p>
              </div>

              <div>
                <Label className="text-xs" htmlFor="accent">
                  Custom accent colour (hex, optional)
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

              <div>
                <Label className="text-xs">Button style</Label>
                <Select
                  value={settings.button_style || "pill"}
                  onValueChange={(v) =>
                    saveMutation.mutate({ button_style: v })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pill">Pill (icon + label)</SelectItem>
                    <SelectItem value="round">Round (icon only)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Icon</Label>
                <Select
                  value={settings.icon || "chat"}
                  onValueChange={(v) => saveMutation.mutate({ icon: v })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chat">Chat bubble</SelectItem>
                    <SelectItem value="message">Message</SelectItem>
                    <SelectItem value="star">Star</SelectItem>
                    <SelectItem value="feedback">Feedback</SelectItem>
                  </SelectContent>
                </Select>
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

          {/* Snippet + preview + checklist */}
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
                <h2 className="font-semibold flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-primary" /> Embed on my
                  website
                </h2>
                <ul className="space-y-2">
                  {checklist.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start gap-2 text-sm"
                    >
                      <span
                        className={
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold " +
                          (item.done
                            ? "bg-primary text-primary-foreground"
                            : "border border-muted-foreground/40 text-muted-foreground")
                        }
                      >
                        {item.done ? "✓" : ""}
                      </span>
                      <span>
                        <span
                          className={
                            item.done
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }
                        >
                          {item.label}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {item.hint}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
                {embedStatus?.last_submission_at && (
                  <p className="text-[11px] text-muted-foreground">
                    Last submission:{" "}
                    {new Date(embedStatus.last_submission_at).toLocaleString()}
                  </p>
                )}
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
                    className={
                      (settings.button_style || "pill") === "round"
                        ? "absolute bottom-4 right-4 w-[52px] h-[52px] rounded-full flex items-center justify-center text-white shadow-lg select-none"
                        : "absolute bottom-4 right-4 h-11 px-5 rounded-full flex items-center justify-center gap-2 text-white shadow-lg font-semibold text-sm select-none"
                    }
                    style={{ backgroundColor: settings.accent || "#fc6602" }}
                  >
                    {(settings.icon || "chat") === "chat" && (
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
                    )}
                    {(settings.icon || "chat") === "message" && (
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
                        <path d="M4 4h16v12H5.17L4 17.17V4z" />
                        <path d="M8 9h8M8 12h5" />
                      </svg>
                    )}
                    {(settings.icon || "chat") === "star" && (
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
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    )}
                    {(settings.icon || "chat") === "feedback" && (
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
                        <path d="M14 9V5a3 3 0 0 0-6 0v4" />
                        <rect x="2" y="9" width="20" height="12" rx="2" />
                        <path d="M9 13l2 2 4-4" />
                      </svg>
                    )}
                    {(settings.button_style || "pill") !== "round" && (
                      <span>{settings.label || "Feedback"}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {previewActive ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={stopPreview}
                    >
                      <X className="w-3.5 h-3.5 mr-1.5" /> Close preview
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={startPreview}
                      disabled={!settings.enabled}
                    >
                      <Play className="w-3.5 h-3.5 mr-1.5" /> Preview widget
                    </Button>
                  )}
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                  >
                    <a
                      href={`/business/${(businesses.find((b) => b.id === businessId) as { slug?: string } | undefined)?.slug || ""}/roadmap`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> View
                      roadmap
                    </a>
                  </Button>
                </div>
                {previewActive && (
                  <p className="text-[11px] text-muted-foreground">
                    The real widget is now floating on this page — click it to
                    open the panel and submit a test entry.
                  </p>
                )}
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
