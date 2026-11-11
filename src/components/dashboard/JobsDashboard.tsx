import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import {
  Plus,
  Pencil,
  Copy,
  Trash2,
  Users,
  Lock,
  Download,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { getMyBusinesses } from "@/lib/directory.functions";
import {
  getOwnerJobs,
  getApplicantCounts,
  getApplicants,
  createJobFn,
  updateJobFn,
  deleteJobFn,
  duplicateJobFn,
  updateApplicationStatusFn,
  jobTypeLabel,
  type JobRow,
} from "@/lib/jobs.functions";
import { toast } from "sonner";

const JOB_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "temporary", label: "Temporary" },
  { value: "internship", label: "Internship" },
];

const APP_STATUSES = ["new", "shortlisted", "rejected", "hired"];

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-500",
  shortlisted: "bg-amber-500/10 text-amber-500",
  rejected: "bg-red-500/10 text-red-500",
  hired: "bg-emerald-500/10 text-emerald-500",
};

interface JobWithBiz extends JobRow {
  business_name: string;
  business_slug: string;
}

export function JobsDashboard() {
  const queryClient = useQueryClient();
  const fetchJobs = useServerFn(getOwnerJobs);
  const fetchCounts = useServerFn(getApplicantCounts);
  const fetchApplicants = useServerFn(getApplicants);
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const createFn = useServerFn(createJobFn);
  const updateFn = useServerFn(updateJobFn);
  const deleteFn = useServerFn(deleteJobFn);
  const duplicateFn = useServerFn(duplicateJobFn);
  const updateStatusFn = useServerFn(updateApplicationStatusFn);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobWithBiz | null>(null);
  const [applicantsJobId, setApplicantsJobId] = useState<string | null>(null);

  const { data: businesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchBusinesses(),
    staleTime: 1000 * 60,
  });

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["owner-jobs"],
    queryFn: () => fetchJobs(),
    staleTime: 1000 * 30,
  });

  const { data: counts } = useQuery({
    queryKey: ["applicant-counts"],
    queryFn: () => fetchCounts(),
    staleTime: 1000 * 30,
  });

  const { data: applicants } = useQuery({
    queryKey: ["applicants", applicantsJobId],
    queryFn: () => fetchApplicants({ data: { job_id: applicantsJobId! } }),
    enabled: !!applicantsJobId,
    staleTime: 1000 * 30,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["owner-jobs"] });
    queryClient.invalidateQueries({ queryKey: ["applicant-counts"] });
  };

  const deleteMutation = useMutation({
    mutationFn: (jobId: string) => deleteFn({ data: { job_id: jobId } }),
    onSuccess: () => {
      toast.success("Job deleted.");
      invalidateAll();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const duplicateMutation = useMutation({
    mutationFn: (jobId: string) => duplicateFn({ data: { job_id: jobId } }),
    onSuccess: () => {
      toast.success("Job duplicated.");
      invalidateAll();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const statusMutation = useMutation({
    mutationFn: (p: { application_id: string; status: string }) =>
      updateStatusFn({
        data: {
          application_id: p.application_id,
          status: p.status as "new" | "shortlisted" | "rejected" | "hired",
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applicants", applicantsJobId],
      });
      toast.success("Applicant status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const jobList = (jobs ?? []) as JobWithBiz[];
  const hasBusinesses = (businesses ?? []).length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Jobs</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Post and manage job openings for your business.
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1.5" disabled={!hasBusinesses}>
              <Plus className="w-4 h-4" /> Post a job
            </Button>
          </DialogTrigger>
          {hasBusinesses && (
            <JobForm
              businesses={businesses ?? []}
              onSubmit={async (vals) => {
                await createFn({ data: vals });
                invalidateAll();
                setCreateOpen(false);
                toast.success("Job posted.");
              }}
            />
          )}
        </Dialog>
      </div>

      {!hasBusinesses && !isLoading ? (
        <DashboardEmptyState
          title="No businesses yet"
          description="Add a business before posting jobs."
          ctaLabel="List your business"
          ctaTo="/for-businesses"
        />
      ) : isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : jobList.length === 0 ? (
        <DashboardEmptyState
          title="No jobs posted yet"
          description="Post your first job opening to start receiving applications."
        />
      ) : (
        <div className="grid gap-4">
          {jobList.map((job) => {
            const count = counts?.[job.id] ?? 0;
            const isFeatured =
              job.featured_until &&
              new Date(job.featured_until).getTime() > Date.now();
            return (
              <Card key={job.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">{job.title}</h3>
                        {isFeatured && (
                          <span className="text-xs font-semibold text-primary">
                            Featured
                          </span>
                        )}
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
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {job.business_name} · {jobTypeLabel(job.job_type)} ·{" "}
                        {job.district_slug.replace(/-/g, " ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() =>
                          setApplicantsJobId(
                            applicantsJobId === job.id ? null : job.id,
                          )
                        }
                      >
                        <Users className="w-3.5 h-3.5" /> {count}
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingJob(job)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </DialogTrigger>
                        {editingJob?.id === job.id && (
                          <JobForm
                            businesses={businesses ?? []}
                            job={editingJob}
                            onSubmit={async (vals) => {
                              await updateFn({
                                data: { job_id: job.id, ...vals },
                              });
                              invalidateAll();
                              setEditingJob(null);
                              toast.success("Job updated.");
                            }}
                          />
                        )}
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => duplicateMutation.mutate(job.id)}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          updateFn({
                            data: {
                              job_id: job.id,
                              status: job.status === "open" ? "closed" : "open",
                            },
                          }).then(() => {
                            invalidateAll();
                            toast.success(
                              job.status === "open"
                                ? "Job closed."
                                : "Job reopened.",
                            );
                          });
                        }}
                      >
                        {job.status === "open" ? "Close" : "Reopen"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => {
                          if (confirm("Delete this job?"))
                            deleteMutation.mutate(job.id);
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Applicants panel */}
      {applicantsJobId && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <Users className="w-4 h-4" /> Applicants
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setApplicantsJobId(null)}
              >
                Close
              </Button>
            </div>
            {(applicants ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No applications yet.
              </p>
            ) : (
              <div className="space-y-3">
                {(applicants ?? []).map((a) => (
                  <div
                    key={a.id}
                    className="rounded-lg border p-3 flex items-start justify-between gap-3 flex-wrap"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium text-sm">
                        {a.applicant_name ?? "Applicant"}
                      </p>
                      {a.note && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {a.note}
                        </p>
                      )}
                      {a.cv_url && (
                        <a
                          href={a.cv_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <Download className="w-3 h-3" /> Download CV
                        </a>
                      )}
                    </div>
                    <Select
                      value={a.status}
                      onValueChange={(v) =>
                        statusMutation.mutate({
                          application_id: a.id,
                          status: v,
                        })
                      }
                    >
                      <SelectTrigger className="w-36 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {APP_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            <span
                              className={`inline-block w-2 h-2 rounded-full mr-1.5 ${STATUS_COLORS[s]}`}
                            />
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ── Job create/edit form ────────────────────────────────────────

interface BizLite {
  id: string;
  name: string;
  slug: string;
  category_slug?: string;
  district_slug?: string;
}

function JobForm({
  businesses,
  job,
  onSubmit,
}: {
  businesses: BizLite[];
  job?: JobWithBiz;
  onSubmit: (vals: Record<string, unknown>) => Promise<void>;
}) {
  const [businessId, setBusinessId] = useState(job?.business_id ?? "");
  const [title, setTitle] = useState(job?.title ?? "");
  const [description, setDescription] = useState(job?.description ?? "");
  const [jobType, setJobType] = useState(job?.job_type ?? "full_time");
  const [categorySlug, setCategorySlug] = useState(job?.category_slug ?? "");
  const [districtSlug, setDistrictSlug] = useState(job?.district_slug ?? "");
  const [salaryMin, setSalaryMin] = useState(
    job?.salary_min_rs?.toString() ?? "",
  );
  const [salaryMax, setSalaryMax] = useState(
    job?.salary_max_rs?.toString() ?? "",
  );
  const [salaryVisible, setSalaryVisible] = useState(
    job?.salary_visible ?? false,
  );
  const [saving, setSaving] = useState(false);

  // Auto-fill category/district from selected business.
  const selectedBiz = businesses.find((b) => b.id === businessId);

  return (
    <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{job ? "Edit job" : "Post a job"}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        {!job && (
          <div>
            <Label className="text-xs">Business</Label>
            <Select
              value={businessId}
              onValueChange={(v) => {
                setBusinessId(v);
                const b = businesses.find((x) => x.id === v);
                if (b?.category_slug) setCategorySlug(b.category_slug);
                if (b?.district_slug) setDistrictSlug(b.district_slug);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select business" />
              </SelectTrigger>
              <SelectContent>
                {businesses.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div>
          <Label className="text-xs">Job title</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Chef"
          />
        </div>
        <div>
          <Label className="text-xs">Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the role, responsibilities and requirements…"
            rows={5}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Job type</Label>
            <Select value={jobType} onValueChange={setJobType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {JOB_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">District</Label>
            <Input
              value={districtSlug}
              onChange={(e) => setDistrictSlug(e.target.value)}
              placeholder="district-slug"
            />
          </div>
        </div>
        <div>
          <Label className="text-xs">Category slug</Label>
          <Input
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            placeholder="e.g. restaurants"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Salary min (Rs)</Label>
            <Input
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="Optional"
            />
          </div>
          <div>
            <Label className="text-xs">Salary max (Rs)</Label>
            <Input
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="Optional"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={salaryVisible}
            onCheckedChange={setSalaryVisible}
            id="sal-vis"
          />
          <Label htmlFor="sal-vis" className="text-sm cursor-pointer">
            Show salary publicly
          </Label>
        </div>
        <Button
          className="w-full"
          disabled={saving || !title || !description || (!job && !businessId)}
          onClick={async () => {
            setSaving(true);
            try {
              await onSubmit({
                business_id: businessId,
                title,
                description,
                job_type: jobType,
                category_slug: categorySlug || selectedBiz?.category_slug || "",
                district_slug: districtSlug || selectedBiz?.district_slug || "",
                salary_min_rs: salaryMin ? Number(salaryMin) : null,
                salary_max_rs: salaryMax ? Number(salaryMax) : null,
                salary_visible: salaryVisible,
              });
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setSaving(false);
            }
          }}
        >
          {saving ? "Saving…" : job ? "Save changes" : "Post job"}
        </Button>
      </div>
    </DialogContent>
  );
}
