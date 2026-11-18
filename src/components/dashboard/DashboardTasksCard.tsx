import { useState } from "react";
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
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DashboardTaskItem } from "@/lib/tasks.functions";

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
}

export function DashboardTasksCard({
  tasks,
  total,
  isLoading,
}: DashboardTasksCardProps) {
  const [showAll, setShowAll] = useState(false);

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

  // Filter tasks with count > 0
  const activeTasks = tasks.filter((t) => t.count > 0);
  const visibleTasks = showAll ? activeTasks : activeTasks.slice(0, 6);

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
                  <Link
                    key={task.id}
                    to={task.link}
                    className="group flex items-center justify-between p-3.5 rounded-xl bg-[#0b0c0e] border border-zinc-800/80 hover:border-[#fc6602] transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 pr-2">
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
                    </div>
                    <div className="shrink-0 w-8 h-8 rounded-lg bg-[#fc6602]/15 border border-[#fc6602]/30 flex items-center justify-center font-bold text-sm text-[#fc6602]">
                      {task.count}
                    </div>
                  </Link>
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
