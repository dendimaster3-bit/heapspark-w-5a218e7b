import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Rocket,
  Wallet,
  Star,
  Users,
  ClipboardList,
  Image as ImageIcon,
  Trophy,
  Gift,
  User,
  ArrowRight,
} from "lucide-react";
import {
  getMyCreatorProfile,
  getCreatorTaskBoard,
  getMyCreatorClaims,
  getMyCreatorSubmissions,
  getCreatorWallet,
} from "@/lib/creator.functions";
import { Card, CardContent } from "@/components/ui/card";

type Tab =
  | "home"
  | "tasks"
  | "my-tasks"
  | "wallet"
  | "content"
  | "leaderboard"
  | "brand-kit"
  | "profile"
  | "referrals";

const NAV: { key: Tab; label: string; icon: typeof Rocket }[] = [
  { key: "home", label: "Home", icon: Rocket },
  { key: "tasks", label: "Task board", icon: ClipboardList },
  { key: "my-tasks", label: "My tasks", icon: Users },
  { key: "wallet", label: "Wallet", icon: Wallet },
  { key: "content", label: "Content", icon: ImageIcon },
  { key: "leaderboard", label: "Level & leaderboard", icon: Trophy },
  { key: "brand-kit", label: "Brand kit", icon: Star },
  { key: "profile", label: "Profile", icon: User },
  { key: "referrals", label: "Referrals", icon: Gift },
];

export default function CreatorDashboard() {
  const [tab, setTab] = useState<Tab>("home");

  const { data: profile } = useQuery({
    queryKey: ["creator-profile"],
    queryFn: () => getMyCreatorProfile(),
  });

  if (!profile) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Become a creator</h1>
        <p className="mt-2 text-muted-foreground">
          You don't have a creator profile yet.
        </p>
        <Link
          to="/creator/signup"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground"
        >
          Join as a creator <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Creator dashboard</h1>
          <p className="text-muted-foreground">
            {profile.display_name} ·{" "}
            <span className="capitalize">{profile.level}</span>
            {profile.is_verified && (
              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                Verified
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Nav */}
      <div className="mt-6 flex flex-wrap gap-2">
        {NAV.map((n) => (
          <button
            key={n.key}
            onClick={() => setTab(n.key)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${
              tab === n.key
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:bg-muted"
            }`}
          >
            <n.icon className="w-4 h-4" />
            {n.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "home" && <HomeTab profile={profile} />}
        {tab === "tasks" && <TaskBoardTab />}
        {tab === "my-tasks" && <MyTasksTab />}
        {tab === "wallet" && <WalletTab />}
        {tab === "content" && <ContentTab />}
        {tab === "leaderboard" && <LeaderboardTab profile={profile} />}
        {tab === "brand-kit" && <BrandKitTab />}
        {tab === "profile" && <ProfileTab profile={profile} />}
        {tab === "referrals" && (
          <div className="rounded-xl border border-border p-6 text-center">
            <Gift className="mx-auto w-8 h-8 text-primary" />
            <p className="mt-3 text-muted-foreground">
              Your referral code works the same here as everywhere else.
            </p>
            <Link
              to="/dashboard/referrals"
              className="mt-3 inline-flex items-center gap-2 text-primary hover:underline"
            >
              Go to referrals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function HomeTab({ profile }: { profile: any }) {
  const { data: wallet } = useQuery({
    queryKey: ["creator-wallet"],
    queryFn: () => getCreatorWallet(),
  });
  const { data: claims } = useQuery({
    queryKey: ["creator-claims"],
    queryFn: () => getMyCreatorClaims(),
  });
  const activeClaims = (claims ?? []).filter(
    (c: any) => c.status === "active" || c.status === "approved",
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardContent className="p-5">
          <Wallet className="w-6 h-6 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Available</p>
          <p className="text-2xl font-bold">
            Rs {(wallet?.available ?? 0).toLocaleString()}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <ClipboardList className="w-6 h-6 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Active tasks</p>
          <p className="text-2xl font-bold">{activeClaims.length}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <Trophy className="w-6 h-6 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Approved</p>
          <p className="text-2xl font-bold">{profile.approved_count}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <Star className="w-6 h-6 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Avg quality</p>
          <p className="text-2xl font-bold">
            {Number(profile.avg_quality).toFixed(1)}
          </p>
        </CardContent>
      </Card>

      {activeClaims.length > 0 && (
        <div className="sm:col-span-2 lg:col-span-4">
          <h2 className="mb-3 font-semibold">Deadlines</h2>
          <div className="space-y-2">
            {activeClaims.map((c: any) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <span className="text-sm">Task {c.task_id.slice(0, 8)}</span>
                <span className="text-sm text-muted-foreground">
                  {c.deadline
                    ? `Due ${new Date(c.deadline).toLocaleDateString()}`
                    : "Awaiting review"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TaskBoardTab() {
  const { data } = useQuery({
    queryKey: ["creator-task-board"],
    queryFn: () => getCreatorTaskBoard(),
  });
  const tasks = data?.tasks ?? [];
  if (!data?.profile) {
    return (
      <p className="text-muted-foreground">
        Complete your profile to see tasks.
      </p>
    );
  }
  if (tasks.length === 0)
    return (
      <p className="text-muted-foreground">
        No tasks available for your level right now.
      </p>
    );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {tasks.map((t: any) => (
        <Card key={t.id}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{t.title}</p>
                <p className="text-sm text-muted-foreground">
                  {t.task_type} · {t.platform}
                </p>
              </div>
              <span className="text-lg font-bold text-primary">
                Rs {Number(t.reward_rs).toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {t.brief}
            </p>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t.slots_total - t.slots_taken} of {t.slots_total} slots left
              </span>
              <span className="text-muted-foreground">
                Due {new Date(t.deadline).toLocaleDateString()}
              </span>
            </div>
            <Link
              to="/dashboard/creator"
              className="mt-3 inline-flex w-full justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              {t.is_pick ? "Apply" : "Claim"}
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function MyTasksTab() {
  const { data: claims } = useQuery({
    queryKey: ["creator-claims"],
    queryFn: () => getMyCreatorClaims(),
  });
  const { data: subs } = useQuery({
    queryKey: ["creator-submissions"],
    queryFn: () => getMyCreatorSubmissions(),
  });
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 font-semibold">My claims</h2>
        {(claims ?? []).length === 0 ? (
          <p className="text-muted-foreground">No claims yet.</p>
        ) : (
          <div className="space-y-2">
            {(claims ?? []).map((c: any) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <span className="text-sm">
                  Task {c.task_id.slice(0, 8)} · {c.kind}
                </span>
                <span className="text-sm capitalize text-muted-foreground">
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div>
        <h2 className="mb-3 font-semibold">My submissions</h2>
        {(subs ?? []).length === 0 ? (
          <p className="text-muted-foreground">No submissions yet.</p>
        ) : (
          <div className="space-y-2">
            {(subs ?? []).map((s: any) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <span className="text-sm">
                  {s.post_url ? "Post" : "File"} ·{" "}
                  {new Date(s.submitted_at).toLocaleDateString()}
                </span>
                <span className="text-sm capitalize text-muted-foreground">
                  {s.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function WalletTab() {
  const { data: wallet } = useQuery({
    queryKey: ["creator-wallet"],
    queryFn: () => getCreatorWallet(),
  });
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold">
              Rs {(wallet?.pending ?? 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Available</p>
            <p className="text-2xl font-bold">
              Rs {(wallet?.available ?? 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Paid out</p>
            <p className="text-2xl font-bold">
              Rs {(wallet?.paid ?? 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>
      <h2 className="mb-3 mt-6 font-semibold">History</h2>
      <div className="space-y-2">
        {(wallet?.rows ?? []).map((r: any) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-lg border border-border p-3"
          >
            <div>
              <span className="text-sm capitalize">
                {r.source.replace("_", " ")}
              </span>
              <span className="ml-2 text-xs text-muted-foreground">
                {new Date(r.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">
                Rs {Number(r.amount_rs).toLocaleString()}
              </p>
              <p className="text-xs capitalize text-muted-foreground">
                {r.status}
              </p>
            </div>
          </div>
        ))}
        {(wallet?.rows ?? []).length === 0 && (
          <p className="text-muted-foreground">No earnings yet.</p>
        )}
      </div>
    </div>
  );
}

function ContentTab() {
  const { data: subs } = useQuery({
    queryKey: ["creator-submissions"],
    queryFn: () => getMyCreatorSubmissions(),
  });
  const approved = (subs ?? []).filter((s: any) => s.status === "approved");
  return (
    <div>
      <h2 className="mb-3 font-semibold">Approved content</h2>
      {approved.length === 0 ? (
        <p className="text-muted-foreground">No approved content yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {approved.map((s: any) => (
            <Card key={s.id}>
              <CardContent className="p-4">
                {s.file_path && (
                  <video
                    src={s.file_path}
                    className="mb-2 w-full rounded"
                    controls
                  />
                )}
                {s.post_url && (
                  <a
                    href={s.post_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    View post
                  </a>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  {new Date(s.submitted_at).toLocaleDateString()} · rights:
                  forever
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function LeaderboardTab({ profile }: { profile: any }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5">
          <Trophy className="w-6 h-6 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Your level</p>
          <p className="text-2xl font-bold capitalize">{profile.level}</p>
          <p className="text-sm text-muted-foreground">
            {profile.approved_count} approved ·{" "}
            {Number(profile.avg_quality).toFixed(1)} avg quality
          </p>
        </CardContent>
      </Card>
      <p className="text-muted-foreground">
        The monthly leaderboard ranks creators by approved tasks and quality.
        Higher levels unlock higher-paying tasks and see new tasks 24 hours
        earlier.
      </p>
    </div>
  );
}

function BrandKitTab() {
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold">Heapspark brand kit</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Use the Heapspark logo, colours and these sample captions in your
            content. Always tag @heapspark.
          </p>
          <div className="mt-4 space-y-2 text-sm">
            <p>
              <strong>Required tag:</strong> @heapspark
            </p>
            <p>
              <strong>Hashtags:</strong> #heapspark #supportlocalmu
            </p>
            <p>
              <strong>Sample caption:</strong> "Loved discovering [business] on
              @heapspark — Mauritius's local business directory."
            </p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold">Dos and don'ts</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>✓ Always disclose paid content (#ad or Paid partnership)</li>
            <li>✓ Tag @heapspark in every post</li>
            <li>✗ Never ask for or post Heapspark reviews</li>
            <li>✗ Never reuse another creator's content</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileTab({ profile }: { profile: any }) {
  return (
    <Card>
      <CardContent className="p-5">
        <h2 className="font-semibold">{profile.display_name}</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Niche</dt>
            <dd className="capitalize">{profile.niche}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Level</dt>
            <dd className="capitalize">{profile.level}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Verified</dt>
            <dd>{profile.is_verified ? "Yes" : "Pending"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Strikes</dt>
            <dd>{profile.strikes}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Languages</dt>
            <dd>{(profile.languages ?? []).join(", ")}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
