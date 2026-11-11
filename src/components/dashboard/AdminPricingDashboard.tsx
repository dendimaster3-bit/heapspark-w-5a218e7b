import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Settings, Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { getSettings } from "@/lib/directory.functions";
import { adminUpdateSettings } from "@/lib/admin.functions";
import { useQueryClient } from "@tanstack/react-query";

const PRICE_FIELDS: { key: string; label: string }[] = [
  { key: "basic_monthly_rs", label: "Basic monthly (Rs)" },
  { key: "basic_annual_rs", label: "Basic annual (Rs)" },
  { key: "pro_monthly_rs", label: "Pro monthly (Rs)" },
  { key: "pro_annual_rs", label: "Pro annual (Rs)" },
  { key: "premium_monthly_rs", label: "Premium monthly (Rs)" },
  { key: "premium_annual_rs", label: "Premium annual (Rs)" },
  { key: "founding_spots", label: "Founding spots" },
  { key: "sale_listing_rs", label: "For-sale listing (Rs)" },
  { key: "launch_rs", label: "Launchpad (Rs)" },
  { key: "ad_spot_rs", label: "Main ad spot (Rs)" },
  { key: "featured_business_rs", label: "Featured business (Rs)" },
  { key: "category_spot_rs", label: "Category spot (Rs)" },
  { key: "audit_rs", label: "Audit business (Rs)" },
  { key: "site_1page_rs", label: "1-page monthly (Rs)" },
  { key: "site_1page_setup_rs", label: "1-page setup (Rs)" },
  { key: "site_5page_rs", label: "5-page monthly (Rs)" },
  { key: "site_5page_setup_rs", label: "5-page setup (Rs)" },
];

export function AdminPricingDashboard() {
  const fetchSettings = useServerFn(getSettings);
  const updateFn = useServerFn(adminUpdateSettings);
  const queryClient = useQueryClient();
  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => fetchSettings(),
  });
  const [announcement, setAnnouncement] = useState("");

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      updateFn({ data: payload }),
    onSuccess: () => {
      toast.success("Settings saved.");
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" /> Pricing & settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Edit every price in the platform. Changes apply immediately.
        </p>
      </div>

      <Card className="rounded-lg border bg-card">
        <CardContent className="p-5 space-y-4">
          <h2 className="font-semibold text-sm">Prices</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRICE_FIELDS.map(({ key, label }) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={key} className="text-xs">
                  {label}
                </Label>
                <Input
                  id={key}
                  type="number"
                  defaultValue={
                    (settings?.[key as keyof typeof settings] as number) ?? ""
                  }
                  className="h-9"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      saveMutation.mutate({ [key]: v });
                    }
                  }}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border bg-card">
        <CardContent className="p-5 space-y-3">
          <h2 className="font-semibold text-sm">Site announcement bar</h2>
          <Textarea
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            placeholder="e.g. Founding membership — 100 spots only"
            maxLength={500}
            rows={2}
          />
          <Button
            size="sm"
            className="gap-1.5"
            disabled={saveMutation.isPending}
            onClick={() =>
              saveMutation.mutate({ announcement })
            }
          >
            <Save className="w-3.5 h-3.5" /> Save announcement
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}