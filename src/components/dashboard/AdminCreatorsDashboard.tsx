import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Sparkles, Check, X, Eye, Pause, Play, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  adminGetCreators,
  adminGetCreatorTasks,
  adminGetCreatorSubmissions,
  adminCreateCreatorTask,
  adminReviewSubmission,
  adminCreatorProfileAction,
} from "@/lib/creator-admin.functions";

type AdminTab = "overview" | "tasks" | "review" | "creators";

export default function AdminCreatorsDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const qc = useQueryClient();

  const { data: creators } = useQuery({
    queryKey: ["admin-creators"],
    queryFn: () => adminGetCreators(),
  });
  const { data: tasks } = useQuery({
    queryKey: ["admin-creator-tasks"],
    queryFn: () => adminGetCreatorTasks(),
  });
  const { data: submissions } = useQuery({
    queryKey: ["admin-creator-submissions"],
    queryFn: () => adminGetCreatorSubmissions(),
  });

  const pendingSubs = (submissions ?? []).filter(
    (s: any) => s.status === "pending",
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold">Creators</h1>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["overview", "Overview"],
            ["tasks", "Tasks"],
            [
              "review",
              `Review queue${pendingSubs.length ? ` (${pendingSubs.length})` : ""}`,
            ],
            ["creators", "Creators"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${
              tab === k
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Active creators"
              value={(creators ?? []).filter((c: any) => !c.is_banned).length}
            />
            <Stat
              label="Tasks live"
              value={(tasks ?? []).filter((t: any) => t.is_open).length}
            />
            <Stat label="Submissions waiting" value={pendingSubs.length} />
            <Stat
              label="Verified creators"
              value={(creators ?? []).filter((c: any) => c.is_verified).length}
            />
          </div>
        )}

        {tab === "tasks" && <TasksTab />}
        {tab === "review" && (
          <ReviewTab
            submissions={pendingSubs}
            onDone={() =>
              qc.invalidateQueries({ queryKey: ["admin-creator-submissions"] })
            }
          />
        )}
        {tab === "creators" && (
          <CreatorsTab
            creators={creators ?? []}
            onDone={() =>
              qc.invalidateQueries({ queryKey: ["admin-creators"] })
            }
          />
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function TasksTab() {
  const createTask = useServerFn(adminCreateCreatorTask);
  const [form, setForm] = useState({
    title: "",
    brief: "",
    task_type: "ugc_video" as const,
    platform: "instagram" as const,
    niche: "",
    min_level: "newcomer" as const,
    min_followers: 0,
    reward_rs: 500,
    slots_total: 3,
    deadline: "",
    is_pick: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createTask({
        data: {
          title: form.title,
          brief: form.brief,
          task_type: form.task_type,
          platform: form.platform,
          niche: form.niche || undefined,
          min_level: form.min_level,
          min_followers: form.min_followers,
          reward_rs: form.reward_rs,
          slots_total: form.slots_total,
          deadline: form.deadline
            ? new Date(form.deadline).toISOString()
            : new Date(Date.now() + 7 * 86400000).toISOString(),
          is_pick: form.is_pick,
        },
      });
      toast.success("Task created");
      setForm((f) => ({ ...f, title: "", brief: "" }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-5">
        <h2 className="font-semibold">Create a task</h2>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <Label>Title</Label>
            <Input
              required
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </div>
          <div>
            <Label>Brief</Label>
            <Textarea
              required
              value={form.brief}
              onChange={(e) =>
                setForm((f) => ({ ...f, brief: e.target.value }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Tasks cannot ask for a Heapspark review or star rating.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>Type</Label>
              <select
                className="w-full rounded-md border border-border bg-background px-3 py-2"
                value={form.task_type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, task_type: e.target.value as any }))
                }
              >
                {["ugc_video", "post", "reel", "spotlight", "story"].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <Label>Platform</Label>
              <select
                className="w-full rounded-md border border-border bg-background px-3 py-2"
                value={form.platform}
                onChange={(e) =>
                  setForm((f) => ({ ...f, platform: e.target.value as any }))
                }
              >
                {["instagram", "facebook", "tiktok", "youtube", "any"].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <Label>Min level</Label>
              <select
                className="w-full rounded-md border border-border bg-background px-3 py-2"
                value={form.min_level}
                onChange={(e) =>
                  setForm((f) => ({ ...f, min_level: e.target.value as any }))
                }
              >
                {["newcomer", "rising", "pro"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <Label>Reward (Rs)</Label>
              <Input
                type="number"
                value={form.reward_rs}
                onChange={(e) =>
                  setForm((f) => ({ ...f, reward_rs: Number(e.target.value) }))
                }
              />
            </div>
            <div>
              <Label>Slots</Label>
              <Input
                type="number"
                value={form.slots_total}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    slots_total: Number(e.target.value),
                  }))
                }
              />
            </div>
            <div>
              <Label>Min followers</Label>
              <Input
                type="number"
                value={form.min_followers}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    min_followers: Number(e.target.value),
                  }))
                }
              />
            </div>
            <div>
              <Label>Deadline</Label>
              <Input
                type="date"
                value={form.deadline}
                onChange={(e) =>
                  setForm((f) => ({ ...f, deadline: e.target.value }))
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_pick}
              onChange={(e) =>
                setForm((f) => ({ ...f, is_pick: e.target.checked }))
              }
            />
            Pick task (creators apply with a pitch)
          </label>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create task"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function ReviewTab({
  submissions,
  onDone,
}: {
  submissions: any[];
  onDone: () => void;
}) {
  const review = useServerFn(adminReviewSubmission);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const decide = async (
    id: string,
    decision: "approved" | "changes_requested" | "rejected",
  ) => {
    try {
      await review({
        data: {
          submission_id: id,
          decision,
          quality_score:
            decision === "approved" ? (scores[id] ?? 4) : undefined,
          note: notes[id] || undefined,
        },
      });
      toast.success(`Submission ${decision.replace("_", " ")}`);
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  if (submissions.length === 0)
    return (
      <p className="text-muted-foreground">
        No submissions waiting for review.
      </p>
    );

  return (
    <div className="space-y-4">
      {submissions.map((s) => (
        <Card key={s.id}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">
                  {s.creator_profiles?.display_name ?? "Unknown creator"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {s.creator_tasks?.title ?? "Task"}
                </p>
              </div>
              <span className="text-sm text-muted-foreground">
                {new Date(s.submitted_at).toLocaleDateString()}
              </span>
            </div>
            {s.post_url && (
              <a
                href={s.post_url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                <Eye className="w-4 h-4" /> View post
              </a>
            )}
            {s.file_path && (
              <video
                src={s.file_path}
                className="mt-2 max-w-sm rounded"
                controls
              />
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {s.status === "pending" && (
                <>
                  <div className="flex items-center gap-1">
                    <Label className="text-xs">Score</Label>
                    <select
                      className="rounded-md border border-border bg-background px-2 py-1 text-sm"
                      value={scores[s.id] ?? 4}
                      onChange={(e) =>
                        setScores((p) => ({
                          ...p,
                          [s.id]: Number(e.target.value),
                        }))
                      }
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    placeholder="Note (optional)"
                    className="max-w-xs"
                    value={notes[s.id] ?? ""}
                    onChange={(e) =>
                      setNotes((p) => ({ ...p, [s.id]: e.target.value }))
                    }
                  />
                  <Button size="sm" onClick={() => decide(s.id, "approved")}>
                    <Check className="w-4 h-4" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => decide(s.id, "changes_requested")}
                  >
                    Request changes
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => decide(s.id, "rejected")}
                  >
                    <X className="w-4 h-4" /> Reject
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function CreatorsTab({
  creators,
  onDone,
}: {
  creators: any[];
  onDone: () => void;
}) {
  const action = useServerFn(adminCreatorProfileAction);
  const [query, setQuery] = useState("");

  const filtered = creators.filter((c: any) =>
    c.display_name?.toLowerCase().includes(query.toLowerCase()),
  );

  const doAction = async (id: string, act: any) => {
    try {
      await action({ data: { profile_id: id, action: act } });
      toast.success("Updated");
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div>
      <Input
        placeholder="Search creators..."
        className="mb-4 max-w-sm"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="space-y-2">
        {filtered.map((c: any) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
          >
            <div>
              <p className="font-semibold">
                {c.display_name}
                {c.is_verified && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    Verified
                  </span>
                )}
                {c.is_paused && (
                  <span className="ml-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-500">
                    Paused
                  </span>
                )}
                {c.is_banned && (
                  <span className="ml-2 rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-500">
                    Banned
                  </span>
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                {c.niche} · {c.level} · {c.approved_count} approved ·{" "}
                {Number(c.avg_quality).toFixed(1)} quality · {c.strikes} strikes
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!c.is_verified && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => doAction(c.id, "verify")}
                >
                  <Check className="w-4 h-4" /> Verify
                </Button>
              )}
              {c.is_verified && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => doAction(c.id, "unverify")}
                >
                  Unverify
                </Button>
              )}
              {!c.is_paused && !c.is_banned && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => doAction(c.id, "pause")}
                >
                  <Pause className="w-4 h-4" /> Pause
                </Button>
              )}
              {c.is_paused && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => doAction(c.id, "unpause")}
                >
                  <Play className="w-4 h-4" /> Unpause
                </Button>
              )}
              {!c.is_banned && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => doAction(c.id, "ban")}
                >
                  <Ban className="w-4 h-4" /> Ban
                </Button>
              )}
              {c.is_banned && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => doAction(c.id, "unban")}
                >
                  Unban
                </Button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-muted-foreground">No creators yet.</p>
        )}
      </div>
    </div>
  );
}
