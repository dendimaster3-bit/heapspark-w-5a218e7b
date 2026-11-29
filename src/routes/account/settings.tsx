import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Bell, Globe, Trash2, Mail, MessageCircle } from "lucide-react";
import { getMyProfile } from "@/lib/profiles.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account/settings")({
  head: () => ({
    meta: [
      { title: "Settings | Heapspark" },
      {
        name: "description",
        content: "Manage your notification and account settings.",
      },
      { property: "og:title", content: "Settings | Heapspark" },
      {
        property: "og:description",
        content: "Manage your notification and account settings.",
      },
    ],
  }),
  component: AccountSettingsPage,
});

function AccountSettingsPage() {
  const getProfile = useServerFn(getMyProfile);
  const qc = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  const [emailNotif, setEmailNotif] = useState(true);
  const [whatsappNotif, setWhatsappNotif] = useState(true);
  const [language, setLanguage] = useState("en");

  async function toggleSetting(
    field: "email_notifications" | "whatsapp_notifications",
    value: boolean,
  ) {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ [field]: value } as never)
        .eq("id", profile!.id);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Settings updated");
    } catch {
      toast.error("Failed to update setting");
    }
  }

  async function handleDeleteAccount() {
    if (
      !confirm(
        "Request account deletion? Your data will be removed within 30 days.",
      )
    )
      return;
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ deletion_requested: true })
        .eq("id", profile!.id);
      if (error) throw error;
      toast.success(
        "Account deletion requested. We'll process it within 30 days.",
      );
    } catch {
      toast.error("Failed to submit request");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Notifications, language, and account preferences.
        </p>
      </div>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-4 h-4" /> Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <div>
                <Label className="cursor-pointer">Email notifications</Label>
                <p className="text-xs text-muted-foreground">
                  Receive updates by email
                </p>
              </div>
            </div>
            <Switch
              checked={emailNotif}
              onCheckedChange={(v) => {
                setEmailNotif(v);
                toggleSetting("email_notifications", v);
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-muted-foreground" />
              <div>
                <Label className="cursor-pointer">WhatsApp notifications</Label>
                <p className="text-xs text-muted-foreground">
                  Receive updates by WhatsApp
                </p>
              </div>
            </div>
            <Switch
              checked={whatsappNotif}
              onCheckedChange={(v) => {
                setWhatsappNotif(v);
                toggleSetting("whatsapp_notifications", v);
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Language */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-4 h-4" /> Language
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-full max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="fr">Français</SelectItem>
              <SelectItem value="kre">Kreol Morisien</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Account deletion */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="w-4 h-4" /> Delete account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Request permanent deletion of your account and data. This action
            cannot be undone.
          </p>
          <Button variant="destructive" onClick={handleDeleteAccount}>
            Request deletion
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
