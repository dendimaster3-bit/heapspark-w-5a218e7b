import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import {
  Search,
  Users,
  Trash2,
  Lock,
  Unlock,
  ExternalLink,
  Briefcase,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEOHead } from "@/components/SEOHead";
import {
  getAdminJobs,
  adminToggleJobStatus,
  adminDeleteJob,
  type AdminJobRow,
} from "@/lib/jobs-demo.functions";
import { jobTypeLabel, formatSalary } from "@/lib/jobs.shared";
import { toast } from "sonner";

export function AdminJobsDashboard() {
  const fetchJobs = useServerFn(getAdminJobs);
  const toggleFn = useServerFn(adminToggleJobStatus);
  const deleteFn = useServerFn(adminDeleteJob);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("");

  const params = useMemo(
    () => ({
      search: search || undefined,
      status:
        statusFilter === "all"
          ? undefined
          : (statusFilter as "open" | "closed"),
      district_slug: districtFilter || undefined,
    }),
    [search, statusFilter, districtFilter],
  );

  const { data: jobs, isLoading } = useQuery<AdminJobRow[]>({
    queryKey: ["admin-jobs", params],
    queryFn: () => fetchJobs({ data: params }),
    staleTime: 1000 * 30,
  });

  const toggleMutation = useMutation({
    mutationFn: (p: { job_id: string; status: "open" | "closed" }) =>
      toggleFn({ data: p }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success("Job status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (jobId: string) => deleteFn({ data: { job_id: jobId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      toast.success("Job deleted.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = jobs ?? [];

  return (
    <div className="space-y-6">
      <SEOHead
        title="Admin Jobs | Heapspark"
        description="Moderate all job postings across Heapspark."
      />
      <div>
        <h1 className="text-2xl font-bold">Jobs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Moderate all job postings across Heapspark.
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search job title or business…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Filter by district slug"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{list.length}</div>
            <div className="text-xs text-muted-foreground">Total jobs</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {list.filter((j) => j.status === "open").length}
            </div>
            <div className="text-xs text-muted-foreground">Open</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {list.filter((j) => j.status === "closed").length}
            </div>
            <div className="text-xs text-muted-foreground">Closed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {list.reduce((sum, j) => sum + j.applicant_count, 0)}
            </div>
            <div className="text-xs text-muted-foreground">Applications</div>
          </CardContent>
        </Card>
      </div>

      {/* Jobs list */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No jobs found</h2>
            <p className="text-muted-foreground">
              {search || statusFilter !== "all" || districtFilter
                ? "Try adjusting your filters."
                : "Jobs posted by businesses will appear here."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((job) => (
            <Card key={job.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold truncate">{job.title}</h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          job.status === "open"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {job.status === "open" ? "Open" : "Closed"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      <Link
                        to={`/business/${job.business_slug}`}
                        className="hover:text-foreground hover:underline"
                      >
                        {job.business_name}
                      </Link>{" "}
                      · {jobTypeLabel(job.job_type)} ·{" "}
                      {job.district_slug.replace(/-/g, " ")}
                      {job.salary_visible && job.salary_max_rs != null
                        ? ` · ${formatSalary(job)}`
                        : ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                      {job.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {job.applicant_count}{" "}
                        {job.applicant_count === 1 ? "applicant" : "applicants"}
                      </span>
                      <span>
                        Posted{" "}
                        {new Date(job.created_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <Link
                        to={`/jobs/${job.slug}`}
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" /> View
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() =>
                        toggleMutation.mutate({
                          job_id: job.id,
                          status: job.status === "open" ? "closed" : "open",
                        })
                      }
                    >
                      {job.status === "open" ? (
                        <>
                          <Lock className="w-3.5 h-3.5" /> Close
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5" /> Reopen
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        if (
                          confirm(
                            `Delete "${job.title}"? This removes it from the platform and all applications.`,
                          )
                        )
                          deleteMutation.mutate(job.id);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
