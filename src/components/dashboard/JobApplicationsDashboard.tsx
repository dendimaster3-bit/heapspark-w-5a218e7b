import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Briefcase } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { getMyApplications, type MyApplication } from "@/lib/jobs.functions";
import { timeAgo } from "@/lib/jobs.shared";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-500",
  shortlisted: "bg-amber-500/10 text-amber-500",
  rejected: "bg-red-500/10 text-red-500",
  hired: "bg-emerald-500/10 text-emerald-500",
};

export function JobApplicationsDashboard() {
  const fetchApps = useServerFn(getMyApplications);

  const { data: apps, isLoading } = useQuery({
    queryKey: ["my-applications"],
    queryFn: () => fetchApps(),
    staleTime: 1000 * 30,
  });

  const list = (apps ?? []) as MyApplication[];

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job applications</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track the jobs you've applied to through Heapspark.
        </p>
      </div>

      {list.length === 0 ? (
        <DashboardEmptyState
          title="No applications yet"
          description="Browse open jobs and apply to start your application history."
          ctaLabel="Browse jobs"
          ctaTo="/jobs"
        />
      ) : (
        <div className="grid gap-4">
          {list.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    {a.job_slug ? (
                      <Link
                        to={`/jobs/${a.job_slug}`}
                        className="font-semibold hover:text-primary"
                      >
                        {a.job_title || "Job"}
                      </Link>
                    ) : (
                      <h3 className="font-semibold">{a.job_title || "Job"}</h3>
                    )}
                    {a.business_slug ? (
                      <Link
                        to={`/business/${a.business_slug}`}
                        className="text-sm text-muted-foreground hover:text-primary"
                      >
                        {a.business_name}
                      </Link>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {a.business_name}
                      </p>
                    )}
                    {a.note && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {a.note}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      Applied {timeAgo(a.created_at)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      STATUS_COLORS[a.status] ??
                      "bg-muted text-muted-foreground"
                    }`}
                  >
                    {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
