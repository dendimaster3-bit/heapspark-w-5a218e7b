import { Clock, Sparkles, CheckCircle2 } from "lucide-react";

export type StatusKey = "all" | "planned" | "in_progress" | "done";

export const STATUS_METADATA: Record<
  string,
  {
    label: string;
    pillClass: string;
    indicatorClass: string;
    badgeText: string;
    description: string;
    icon: typeof Clock;
  }
> = {
  planned: {
    label: "Planned",
    pillClass: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    indicatorClass: "bg-purple-500",
    badgeText: "PLANNED",
    description: "Features approved and queued for development",
    icon: Clock,
  },
  in_progress: {
    label: "In Progress",
    pillClass: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    indicatorClass: "bg-amber-500",
    badgeText: "IN PROGRESS",
    description: "Actively being developed right now",
    icon: Sparkles,
  },
  done: {
    label: "Live",
    pillClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    indicatorClass: "bg-emerald-500",
    badgeText: "LIVE",
    description: "Released and available to all customers",
    icon: CheckCircle2,
  },
};
