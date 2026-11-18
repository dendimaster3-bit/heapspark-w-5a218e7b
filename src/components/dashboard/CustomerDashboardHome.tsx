import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getCustomerTasks } from "@/lib/tasks.functions";
import { DashboardTasksCard } from "@/components/dashboard/DashboardTasksCard";
import { useTaskPrefs } from "@/hooks/use-task-prefs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Star,
  MessageSquare,
  Briefcase,
  Rocket,
  ArrowRight,
} from "lucide-react";
import { setActiveMode } from "@/lib/profiles.functions";
import { useQueryClient } from "@tanstack/react-query";

export function CustomerDashboardHome() {
  const { user } = useAuthSession();
  const fetchTasks = useServerFn(getCustomerTasks);
  const saveMode = useServerFn(setActiveMode);
  const queryClient = useQueryClient();
  const { snoozes, onSnooze, onDismiss, onRestore, onTotalChange } =
    useTaskPrefs("customer");

  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ["customer-tasks", user?.id],
    queryFn: () =>
      user?.id ? fetchTasks({ data: { userId: user.id } }) : null,
    enabled: !!user?.id,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const switchToBusiness = async () => {
    try {
      await saveMode({ data: { active_mode: "business" } });
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
    } catch (e) {
      console.error(e);
    }
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "there";

  return (
    <div className="space-y-6">
      {/* Tasks Card at top */}
      <DashboardTasksCard
        tasks={tasksData?.tasks ?? []}
        total={tasksData?.total ?? 0}
        isLoading={tasksLoading}
        snoozes={snoozes}
        onSnooze={onSnooze}
        onDismiss={onDismiss}
        onRestore={onRestore}
        onTotalChange={onTotalChange}
      />

      {/* Welcome Banner matching screenshot */}
      <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-5 sm:p-6 shadow-sm">
        <CardContent className="p-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Welcome back, {displayName}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Your reviews, feedback, job applications, and referral rewards in
              one place.
            </p>
          </div>
          <Button
            onClick={switchToBusiness}
            className="bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold rounded-xl shrink-0"
          >
            Switch to Business
          </Button>
        </CardContent>
      </Card>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-4">
          <div className="flex items-center gap-2 mb-2 text-zinc-400">
            <Star className="w-4 h-4 text-[#fc6602]" />
            <span className="text-xs font-medium">My reviews</span>
          </div>
          <div className="text-2xl font-bold text-white">0</div>
          <p className="text-xs text-zinc-500 mt-1">Published reviews</p>
        </Card>

        <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-4">
          <div className="flex items-center gap-2 mb-2 text-zinc-400">
            <MessageSquare className="w-4 h-4 text-[#fc6602]" />
            <span className="text-xs font-medium">Open feedback</span>
          </div>
          <div className="text-2xl font-bold text-white">0</div>
          <p className="text-xs text-zinc-500 mt-1">Feedback items</p>
        </Card>

        <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-4">
          <div className="flex items-center gap-2 mb-2 text-zinc-400">
            <Briefcase className="w-4 h-4 text-[#fc6602]" />
            <span className="text-xs font-medium">Job applications</span>
          </div>
          <div className="text-2xl font-bold text-white">0</div>
          <p className="text-xs text-zinc-500 mt-1">Submitted applications</p>
        </Card>

        <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-4">
          <div className="flex items-center gap-2 mb-2 text-zinc-400">
            <Rocket className="w-4 h-4 text-[#fc6602]" />
            <span className="text-xs font-medium">Upvotes given</span>
          </div>
          <div className="text-2xl font-bold text-white">0</div>
          <p className="text-xs text-zinc-500 mt-1">On Launchpad</p>
        </Card>
      </div>

      {/* Quick Links */}
      <Card className="rounded-2xl border border-zinc-800/80 bg-[#121418] p-5">
        <h2 className="text-sm font-semibold text-white mb-3">
          Quick Navigation
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <Button
            asChild
            variant="outline"
            className="justify-between bg-[#0b0c0e] border-zinc-800 hover:border-zinc-700 text-zinc-200"
          >
            <Link to="/dashboard/my-reviews">
              <span>View my reviews</span>
              <ArrowRight className="w-4 h-4 text-zinc-400" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="justify-between bg-[#0b0c0e] border-zinc-800 hover:border-zinc-700 text-zinc-200"
          >
            <Link to="/dashboard/referrals">
              <span>My referral rewards</span>
              <ArrowRight className="w-4 h-4 text-zinc-400" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="justify-between bg-[#0b0c0e] border-zinc-800 hover:border-zinc-700 text-zinc-200"
          >
            <Link to="/dashboard/job-applications">
              <span>Job applications</span>
              <ArrowRight className="w-4 h-4 text-zinc-400" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
