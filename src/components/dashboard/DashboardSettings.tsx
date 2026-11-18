import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { getMyProfile } from "@/lib/profiles.functions";
import { updateMyProfile } from "@/lib/profile-settings.functions";
import {
  updateEmailPrefs,
  getMyNotifications,
} from "@/lib/notifications.functions";
import { getTaskPrefs, restoreTask } from "@/lib/task-prefs.functions";
import { TaskAchievements } from "@/components/dashboard/TaskAchievements";

/**
 * Account settings — edit display name, phone and avatar. role is read-only.
 */
export function DashboardSettings() {
  const getProfile = useServerFn(getMyProfile);
  const updateProfile = useServerFn(updateMyProfile);
  const savePrefsFn = useServerFn(updateEmailPrefs);
  const fetchNotifs = useServerFn(getMyNotifications);
  const fetchTaskPrefs = useServerFn(getTaskPrefs);
  const restoreTaskFn = useServerFn(restoreTask);
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });
  const { data: notifications = [] } = useQuery({
    queryKey: ["my-notifications"],
    queryFn: () => fetchNotifs(),
  });
  const { data: taskPrefs } = useQuery({
    queryKey: ["profile-task-prefs"],
    queryFn: () => fetchTaskPrefs(),
  });

  const dismissedTasks = (taskPrefs?.snoozes ?? []).filter((s) => s.dismissed);

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [saving, setSaving] = useState(false);

  // Per-event email prefs. Default ON (true). Toggle off to opt out.
  const eventTypes = [...new Set(notifications.map((n) => n.event))];
  const [emailPrefs, setEmailPrefsState] = useState<Record<string, boolean>>(
    {},
  );
  const prefFor = (e: string) =>
    emailPrefs[e] !== undefined ? emailPrefs[e] : true;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ data: { full_name: fullName, phone } });
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-bold mb-4">Settings</h2>
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full-name">Full name</Label>
              <Input
                id="full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={profile ? "" : ""}
                disabled
                placeholder={profile ? undefined : "—"}
              />
              <p className="text-xs text-muted-foreground">
                Email is managed through your account and cannot be changed
                here.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+230 5XXX XXXX"
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <div className="rounded-lg border bg-muted/30 px-3 py-2 text-sm capitalize">
                {profile?.role ?? "customer"}
              </div>
              <p className="text-xs text-muted-foreground">
                Roles are managed by administrators.
              </p>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {eventTypes.length > 0 && (
        <Card className="mt-6">
          <CardContent className="p-6 space-y-4">
            <div>
              <h3 className="font-semibold text-sm">Email notifications</h3>
              <p className="text-xs text-muted-foreground mt-1">
                In-app alerts always stay on. Toggle email off per event type.
              </p>
            </div>
            <div className="space-y-2">
              {eventTypes.map((e) => (
                <div
                  key={e}
                  className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5"
                >
                  <Label
                    htmlFor={`pref-${e}`}
                    className="text-sm font-medium capitalize"
                  >
                    {e.replace(/-/g, " ")}
                  </Label>
                  <Switch
                    id={`pref-${e}`}
                    checked={prefFor(e)}
                    onCheckedChange={async (v) => {
                      const next = { ...emailPrefs, [e]: v };
                      setEmailPrefsState(next);
                      try {
                        await savePrefsFn({ data: { prefs: next } });
                        toast.success("Email preference saved");
                        queryClient.invalidateQueries({
                          queryKey: ["my-profile"],
                        });
                      } catch {
                        toast.error("Failed to save preference");
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Task achievements */}
      <div className="mt-6">
        <TaskAchievements />
      </div>

      {/* Restore dismissed tasks */}
      {dismissedTasks.length > 0 && (
        <Card className="mt-6">
          <CardContent className="p-6 space-y-3">
            <div>
              <h3 className="font-semibold text-sm">Dismissed tasks</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Restore tasks you dismissed so they reappear on your dashboard.
              </p>
            </div>
            <div className="space-y-2">
              {dismissedTasks.map((t) => (
                <div
                  key={t.taskId}
                  className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5"
                >
                  <span className="text-sm font-medium capitalize">
                    {t.taskId
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        await restoreTaskFn({ data: { taskId: t.taskId } });
                        queryClient.invalidateQueries({
                          queryKey: ["profile-task-prefs"],
                        });
                        toast.success("Task restored");
                      } catch {
                        toast.error("Failed to restore task");
                      }
                    }}
                  >
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
