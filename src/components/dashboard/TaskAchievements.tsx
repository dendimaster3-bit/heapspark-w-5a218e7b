import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Award, CheckCircle2, Flame, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getTaskPrefs } from "@/lib/task-prefs.functions";

/**
 * Achievement badges based on the user's lifetime completed-task count.
 * Shown on the Settings / profile page.
 */
const TIERS = [
  {
    threshold: 1,
    label: "First Step",
    icon: CheckCircle2,
    desc: "1 task completed",
  },
  {
    threshold: 10,
    label: "Getting Things Done",
    icon: Award,
    desc: "10 tasks completed",
  },
  {
    threshold: 50,
    label: "Productivity Pro",
    icon: Flame,
    desc: "50 tasks completed",
  },
  {
    threshold: 100,
    label: "Task Master",
    icon: Trophy,
    desc: "100 tasks completed",
  },
];

export function TaskAchievements() {
  const fetchPrefs = useServerFn(getTaskPrefs);
  const { data: prefs } = useQuery({
    queryKey: ["profile-task-prefs"],
    queryFn: () => fetchPrefs(),
  });

  const completed = prefs?.stats?.completedCount ?? 0;

  // Current + next tier
  let currentIdx = -1;
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (completed >= TIERS[i].threshold) {
      currentIdx = i;
      break;
    }
  }
  const nextTier =
    currentIdx >= 0 && currentIdx < TIERS.length - 1
      ? TIERS[currentIdx + 1]
      : null;
  const progress = nextTier
    ? Math.min(
        100,
        Math.round(
          ((completed - TIERS[currentIdx].threshold) /
            (nextTier.threshold - TIERS[currentIdx].threshold)) *
            100,
        ),
      )
    : 100;

  return (
    <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418]">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#fc6602]" />
            Task Achievements
          </h3>
          <span className="text-2xl font-bold text-[#fc6602]">{completed}</span>
        </div>
        <p className="text-xs text-zinc-400 mb-4">
          Tasks you've completed across all dashboards.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TIERS.map((tier, i) => {
            const unlocked = completed >= tier.threshold;
            const Icon = tier.icon;
            return (
              <div
                key={tier.label}
                className={`rounded-xl border p-3 text-center transition-all ${
                  unlocked
                    ? "border-[#fc6602]/40 bg-[#fc6602]/10"
                    : "border-zinc-800 bg-[#0b0c0e] opacity-50"
                }`}
              >
                <Icon
                  className={`w-6 h-6 mx-auto mb-1.5 ${unlocked ? "text-[#fc6602]" : "text-zinc-600"}`}
                />
                <p
                  className={`text-xs font-semibold ${unlocked ? "text-white" : "text-zinc-500"}`}
                >
                  {tier.label}
                </p>
                <p className="text-[10px] text-zinc-500 mt-0.5">{tier.desc}</p>
              </div>
            );
          })}
        </div>

        {nextTier && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
              <span>
                {nextTier.threshold - completed} to go until "{nextTier.label}"
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#fc6602] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
