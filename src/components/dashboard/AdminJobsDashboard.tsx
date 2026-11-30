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
  Download,
  Loader2,
  Mail,
  MessageCircle,
  FileText,
  Eye,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SEOHead } from "@/components/SEOHead";
import { AdminSubmissionsView } from "@/components/dashboard/AdminSubmissionsView";
import {
  getAdminJobs,
  adminToggleJobStatus,
  adminDeleteJob,
  getAdminApplicants,
  type AdminJobRow,
  type AdminApplicantRow,
} from "@/lib/jobs-demo.functions";
import { jobTypeLabel, formatSalary } from "@/lib/jobs.shared";
import { toast } from "sonner";

function csvEscape(val: unknown): string {
  const s = val == null ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function applicantsCsv(rows: AdminApplicantRow[]): string {
  const header = [
    "applicant_name",
    "email",
    "phone",
    "whatsapp",
    "job_title",
    "business_name",
    "status",
    "applied_at",
    "note",
    "cv_url",
  ];
  const data = rows.map((a) =>
    [
      a.applicant_name ?? "",
      a.applicant_email ?? "",
      a.applicant_phone ?? "",
      a.whatsapp_number ?? "",
      a.job_title,
      a.business_name,
      a.status,
      a.created_at,
      a.note ?? "",
      a.cv_url ?? "",
    ]
      .map(csvEscape)
      .join(","),
  );
  return [header.join(","), ...data].join("\n");
}

function downloadCsv(csv: string, filename: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminJobsDashboard() {
  const fetchJobs = useServerFn(getAdminJobs);
  const toggleFn = useServerFn(adminToggleJobStatus);
  const deleteFn = useServerFn(adminDeleteJob);
  const fetchApplicants = useServerFn(getAdminApplicants);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("");
  const [detailApplicant, setDetailApplicant] =
    useState<AdminApplicantRow | null>(null);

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

  const { data: applicants, isLoading: applicantsLoading } = useQuery<
    AdminApplicantRow[]
  >({
    queryKey: ["admin-applicants"],
    queryFn: () => fetchApplicants(),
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
  const applicantList = applicants ?? [];

  function handleExportApplicants() {
    if (applicantList.length === 0) {
      toast.error("No applications to export.");
      return;
    }
    downloadCsv(
      applicantsCsv(applicantList),
      `job-applicants-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`Exported ${applicantList.length} applicants.`);
  }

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

      {/* New job_post submissions */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">New job-post submissions</h2>
        <p className="text-sm text-muted-foreground -mt-2">
          Jobs submitted via the pop-up form. Approve to publish, reject to keep
          it off the site.
        </p>
        <AdminSubmissionsView
          types={["job_post"]}
          exportName="job-post-submissions"
        />
      </section>

      {/* Applicants */}
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" /> Applicants
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Everyone who applied to a job on Heapspark. Export the CSV to send
              to the business owner.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportApplicants}
            className="gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>

        {applicantsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        ) : applicantList.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No applications yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {applicantList.map((a) => {
              const whatsapp = a.whatsapp_number || a.applicant_phone;
              return (
                <Card key={a.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm">
                            {a.applicant_name ?? "Applicant"}
                          </p>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {a.status}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(a.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Applied to <strong>{a.job_title}</strong>
                          {a.business_name ? ` at ${a.business_name}` : ""}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
                          {a.applicant_email && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" /> {a.applicant_email}
                            </span>
                          )}
                          {whatsapp && (
                            <span className="flex items-center gap-1 text-emerald-500">
                              <MessageCircle className="w-3 h-3" /> {whatsapp}
                            </span>
                          )}
                          {a.cv_url && (
                            <a
                              href={a.cv_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-primary hover:underline"
                            >
                              <FileText className="w-3 h-3" /> CV
                            </a>
                          )}
                        </div>
                        {a.note && (
                          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                            {a.note}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => setDetailApplicant(a)}
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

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

      {/* Applicant detail dialog */}
      <Dialog
        open={!!detailApplicant}
        onOpenChange={(open) => !open && setDetailApplicant(null)}
      >
        {detailApplicant && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Applicant details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-lg bg-muted/40 border">
                <h3 className="font-semibold text-lg">
                  {detailApplicant.applicant_name ?? "Applicant"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Applied for: {detailApplicant.job_title}
                  {detailApplicant.business_name
                    ? ` at ${detailApplicant.business_name}`
                    : ""}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Date:{" "}
                  {new Date(detailApplicant.created_at).toLocaleDateString(
                    "en-GB",
                    { day: "numeric", month: "long", year: "numeric" },
                  )}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Contact information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  {detailApplicant.whatsapp_number && (
                    <div className="flex items-center gap-2 p-2.5 rounded-md border bg-card">
                      <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-muted-foreground">
                          WhatsApp
                        </p>
                        <a
                          href={`https://wa.me/${detailApplicant.whatsapp_number.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-emerald-500 hover:underline truncate block"
                        >
                          {detailApplicant.whatsapp_number}
                        </a>
                      </div>
                    </div>
                  )}
                  {detailApplicant.applicant_phone &&
                    !detailApplicant.whatsapp_number && (
                      <div className="flex items-center gap-2 p-2.5 rounded-md border bg-card">
                        <MessageCircle className="w-4 h-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-muted-foreground">
                            Phone
                          </p>
                          <a
                            href={`tel:${detailApplicant.applicant_phone}`}
                            className="text-xs font-medium hover:underline truncate block"
                          >
                            {detailApplicant.applicant_phone}
                          </a>
                        </div>
                      </div>
                    )}
                  {detailApplicant.applicant_email && (
                    <div className="flex items-center gap-2 p-2.5 rounded-md border bg-card">
                      <Mail className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-muted-foreground">
                          Email
                        </p>
                        <a
                          href={`mailto:${detailApplicant.applicant_email}`}
                          className="text-xs font-medium hover:underline truncate block"
                        >
                          {detailApplicant.applicant_email}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {detailApplicant.note && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Note from candidate
                  </h4>
                  <div className="p-3 rounded-md bg-muted/30 border text-sm leading-relaxed whitespace-pre-wrap">
                    {detailApplicant.note}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Resume / CV
                </h4>
                {detailApplicant.cv_url ? (
                  <div className="flex items-center justify-between p-3 rounded-md border bg-card">
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="w-4 h-4 text-primary" />
                      <span>Applicant CV</span>
                    </div>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="gap-1.5 h-8 text-xs"
                    >
                      <a
                        href={detailApplicant.cv_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No CV file attached.
                  </p>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
