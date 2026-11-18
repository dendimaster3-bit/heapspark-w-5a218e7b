import { useState, useEffect, useRef } from "react";
import { Link } from "@/lib/router-compat";
import {
  Landmark,
  Briefcase,
  Star,
  MessageSquare,
  User,
  Users,
  Store,
  Shield,
  Handshake,
  Gift,
  Edit,
  Phone,
  CreditCard,
  BellOff,
  Clock,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import type { DashboardTaskItem } from "@/lib/tasks.functions";
import type { TaskSnooze } from "@/lib/task-prefs.functions";
import { taskCompleteFeedback } from "@/lib/task-feedback";

const ICON_MAP: Record<string, LucideIcon> = {
  Bank: Landmark,
  Briefcase,
  Star,
  MessageSquare,
  User,
  Users,
  Store,
  Shield,
  Handshake,
  Gift,
  Edit,
  Phone,
  CreditCard,
};

interface DashboardTasksCardProps {
  tasks: DashboardTaskItem[];
  total: number;
  isLoading?: boolean;
  snoozes?: TaskSnooze[];
  onSnooze?: (taskId: string, hours: number) => void;
  onDismiss?: (taskId: string) => void;
  onRestore?: (taskId: string) => void;
  onTotalChange?: (total: number) => void;
}

export function DashboardTasksCard({
  tasks,
  total,
  isLoading,
  snoozes = [],
  onSnooze,
  onDismiss,
  onRestore,
  onTotalChange,
}: DashboardTasksCardProps) {
  const [showAll, setShowAll] = useState(false);
  const prevTotalRef = useRef<number | null>(null);

  // Detect a drop in the open-task total => a task was completed elsewhere.
  // Fire feedback + notify parent so the completed-count achievement updates.
  useEffect(() => {
    if (isLoading) return;
    const prev = prevTotalRef.current;
    if (prev !== null && total < prev) {
      taskCompleteFeedback();
      toast.success("Task completed", {
        description: `${prev - total} task${prev - total === 1 ? "" : "s"} cleared. Keep it up!`,
      });
    }
    prevTotalRef.current = total;
    onTotalChange?.(total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, isLoading]);

  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 w-20 bg-zinc-800/60 rounded animate-pulse" />
          <div className="h-4 w-12 bg-zinc-800/60 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-zinc-800/30 border border-zinc-800/50 animate-pulse"
            />
          ))}
        </div>
      </Card>
    );
  }

  const now = Date.now();
  const snoozeMap = new Map(snoozes.map((s) => [s.taskId, s]));

  // Filter tasks with count > 0, then exclude snoozed (until future) & dismissed.
  const activeTasks = tasks.filter((t) => {
    if (t.count <= 0) return false;
    const s = snoozeMap.get(t.id);
    if (!s) return true;
    if (s.dismissed) return false;
    if (s.snoozedUntil && new Date(s.snoozedUntil).getTime() > now)
      return false;
    return true;
  });

  const visibleTasks = showAll ? activeTasks : activeTasks.slice(0, 6);

  const handleSnooze = (taskId: string, hours: number) => {
    onSnooze?.(taskId, hours);
    toast.success(`Snoozed for ${hours}h`, {
      description: "It'll reappear later.",
    });
  };
  const handleDismiss = (taskId: string) => {
    onDismiss?.(taskId);
    toast.success("Task dismissed", {
      description: "You can restore it from Settings.",
    });
  };

  return (
    <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-5 sm:p-6 shadow-sm">
      <CardContent className="p-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Tasks</h2>
          <span className="text-xs sm:text-sm font-medium text-zinc-400">
            {total} to do
          </span>
        </div>

        {activeTasks.length === 0 ? (
          <div className="py-6 px-4 text-center rounded-xl bg-[#0b0c0e]/60 border border-zinc-800/50">
            <p className="text-sm text-zinc-400">
              All caught up. New tasks appear here as soon as something needs
              you.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleTasks.map((task) => {
                const Icon = ICON_MAP[task.iconName] || Star;
                return (
                  <div
                    key={task.id}
                    className="group relative flex items-center justify-between p-3.5 rounded-xl bg-[#0b0c0e] border border-zinc-800/80 hover:border-[#fc6602] transition-all"
                  >
                    <Link
                      to={task.link}
                      className="flex items-center gap-3.5 min-w-0 pr-2 flex-1"
                    >
                      <div className="w-[46px] h-[46px] shrink-0 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 group-hover:text-[#fc6602] transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-white truncate group-hover:text-[#fc6602] transition-colors">
                          {task.name}
                        </h3>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                          {task.detail}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="w-8 h-8 rounded-lg bg-[#fc6602]/15 border border-[#fc6602]/30 flex items-center justify-center font-bold text-sm text-[#fc6602]">
                        {task.count}
                      </div>
                      {(onSnooze || onDismiss) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              aria-label="Task options"
                              className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 transition-colors"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="bg-[#1a1c20] border-zinc-700 text-zinc-200"
                          >
                            <DropdownMenuItem
                              onClick={() => handleSnooze(task.id, 1)}
                              className="hover:bg-zinc-800 focus:bg-zinc-800 cursor-pointer"
                            >
                              <Clock className="w-4 h-4 mr-2" /> Snooze 1 hour
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleSnooze(task.id, 4)}
                              className="hover:bg-zinc-800 focus:bg-zinc-800 cursor-pointer"
                            >
                              <Clock className="w-4 h-4 mr-2" /> Snooze 4 hours
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleSnooze(task.id, 24)}
                              className="hover:bg-zinc-800 focus:bg-zinc-800 cursor-pointer"
                            >
                              <Clock className="w-4 h-4 mr-2" /> Snooze until
                              tomorrow
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDismiss(task.id)}
                              className="hover:bg-zinc-800 focus:bg-zinc-800 cursor-pointer text-zinc-400"
                            >
                              <BellOff className="w-4 h-4 mr-2" /> Dismiss
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {activeTasks.length > 6 && !showAll && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAll(true)}
                className="bg-[#0b0c0e] border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:border-zinc-700 rounded-lg h-9"
              >
                View all {activeTasks.length} tasks
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
