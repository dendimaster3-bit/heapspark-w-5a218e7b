import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { AdminOverviewDashboard } from "@/components/dashboard/AdminOverviewDashboard";
import { getMyProfile } from "@/lib/profiles.functions";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: DashboardIndex,
});

function DashboardIndex() {
  const getProfile = useServerFn(getMyProfile);
  const navigate = useNavigate();
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  const isAdmin = profile?.role === "superadmin" || profile?.active_mode === "admin";

  useEffect(() => {
    if (profile && !isAdmin) {
      navigate({ to: "/account/profile" });
    }
  }, [profile, isAdmin, navigate]);

  if (isAdmin) {
    return <AdminOverviewDashboard />;
  }

  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-muted-foreground">Redirecting to your account…</p>
    </div>
  );
}