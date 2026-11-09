import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile } from "@/lib/profiles.functions";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import type { DashboardMode } from "@/components/dashboard/dashboard-nav";

/**
 * Dashboard home — mode-aware overview. Shows different empty-state copy
 * for customer / business / admin until real metrics are wired.
 */
export function DashboardHome() {
  const getProfile = useServerFn(getMyProfile);
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });
  const mode = (profile?.active_mode as DashboardMode) ?? "customer";

  const copy: Record<DashboardMode, { title: string; desc: string }> = {
    customer: {
      title: "Welcome to your dashboard",
      desc: "Track your reviews, feedback, saved businesses, job applications and launches — all in one place.",
    },
    business: {
      title: "Your business overview",
      desc: "Manage your business profile, reviews, feedback, jobs, listings, launchpad and billing.",
    },
    admin: {
      title: "Admin overview",
      desc: "Manage users, businesses, moderation, jobs, payments and platform settings.",
    },
  };

  return (
    <DashboardEmptyState
      title={copy[mode].title}
      description={copy[mode].desc}
    />
  );
}
