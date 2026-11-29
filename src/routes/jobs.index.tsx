import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Search, MapPin, Briefcase, Zap, Plus } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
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
  getPublicJobs,
  getJobFilterOptions,
  jobTypeLabel,
  formatSalary,
  type JobWithBusiness,
} from "@/lib/jobs.functions";
import { timeAgo } from "@/lib/jobs.shared";
import { getMyBusinesses } from "@/lib/directory.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { FormPopup, type FormPopupConfig } from "@/components/FormPopup";
import { getMyActivePlan, checkCanUseUser } from "@/lib/features.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/jobs/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["job-filter-options"],
      queryFn: () => getJobFilterOptions(),
      staleTime: 1000 * 60 * 10,
    });
    await context.queryClient.ensureQueryData({
      queryKey: ["public-jobs", {}],
      queryFn: () =>
        getPublicJobs({
          data: {},
        }),
      staleTime: 1000 * 60,
    });
  },
  component: JobsPage,
});

const JOB_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "temporary", label: "Temporary" },
  { value: "internship", label: "Internship" },
];

function JobsPage() {
  const { user } = useAuthSession();
  const [keyword, setKeyword] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [jobType, setJobType] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [postConfig, setPostConfig] = useState<FormPopupConfig | null>(null);

  const fetchJobs = useServerFn(getPublicJobs);
  const fetchOptions = useServerFn(getJobFilterOptions);
  const fetchMyPlan = useServerFn(getMyActivePlan);
  const fetchCanUse = useServerFn(checkCanUseUser);
  const fetchBusinesses = useServerFn(getMyBusinesses);

  const { data: options } = useQuery({
    queryKey: ["job-filter-options"],
    queryFn: () => fetchOptions(),
    staleTime: 1000 * 60 * 10,
  });

  const filterParams = useMemo(
    () => ({
      keyword: keyword || undefined,
      district_slug: district || undefined,
      category_slug: category || undefined,
      job_type: jobType || undefined,
      salary_min: salaryMin ? Number(salaryMin) : undefined,
      salary_max: salaryMax ? Number(salaryMax) : undefined,
    }),
    [keyword, district, category, jobType, salaryMin, salaryMax],
  );

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["public-jobs", filterParams],
    queryFn: () => fetchJobs({ data: filterParams }),
    staleTime: 1000 * 60,
  });

  const { data: myPlanData } = useQuery({
    queryKey: ["my-active-plan-jobs"],
    queryFn: () => fetchMyPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const { data: canPostJob } = useQuery({
    queryKey: ["can-use-jobs"],
    queryFn: () => fetchCanUse({ data: { feature: "jobs" } }),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const { data: myBusinesses } = useQuery({
    queryKey: ["my-businesses-jobs"],
    queryFn: () => fetchBusinesses(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const approvedBusinesses = (myBusinesses ?? []).filter(
    (b) => b.status === "active" || b.status === "approved",
  );

  const list = (jobs ?? []) as JobWithBusiness[];

  function handlePostJob() {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (approvedBusinesses.length === 0) {
      toast.info(
        "You need to list a business first before posting a job. List your business to get started.",
      );
      window.location.href = "/for-businesses";
      return;
    }
    const plan = myPlanData?.plan ?? "free";
    if (plan === "free") {
      toast.info(
        "Posting is free with a Spark plan (Rs 500/year). List your business to get started.",
      );
      window.location.href = "/for-businesses";
      return;
    }
    if (!canPostJob) {
      toast.error("Your plan does not include job postings.");
      return;
    }
    setPostConfig({
      formType: "job_post",
      title: "Post a job",
      description:
        "Fill in the details below. Our team will review and publish your listing.",
      thankYouMessage:
        "Thanks! We'll review your job posting and publish it once approved.",
      fields: [
        {
          name: "title",
          label: "Job title",
          required: true,
          placeholder: "e.g. Barista",
        },
        {
          name: "description",
          label: "Job description",
          type: "textarea",
          required: true,
          placeholder: "Describe the role…",
        },
        {
          name: "job_type",
          label: "Job type",
          type: "select",
          required: true,
          options: [
            { value: "full_time", label: "Full-time" },
            { value: "part_time", label: "Part-time" },
            { value: "contract", label: "Contract" },
            { value: "temporary", label: "Temporary" },
            { value: "internship", label: "Internship" },
          ],
        },
        {
          name: "salary_min",
          label: "Salary from (Rs)",
          type: "text",
          placeholder: "e.g. 25000",
        },
        {
          name: "salary_max",
          label: "Salary to (Rs)",
          type: "text",
          placeholder: "e.g. 40000",
        },
        {
          name: "contact_email",
          label: "Contact email",
          type: "email",
          required: true,
        },
        {
          name: "contact_whatsapp",
          label: "WhatsApp number",
          type: "tel",
          placeholder: "+230 XXXX XXXX",
        },
      ],
    });
    setPostOpen(true);
  }

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-foreground py-10">
      <SEOHead
        title="Jobs in Mauritius | Heapspark"
        description="Every role is posted by a verified local business."
        canonical="/jobs"
      />
      <div className="container max-w-7xl px-4 md:px-6">
        {/* Title area matching Image 3 */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
                Find a job in Mauritius
              </h1>
              <p className="text-sm md:text-base text-zinc-400 mt-2">
                Every role is posted by a verified local business.
              </p>
            </div>
            <Button
              onClick={handlePostJob}
              className="bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold px-5 py-2.5 rounded-lg shrink-0 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Post a job
            </Button>
          </div>
        </div>

        {/* Filters Card matching Image 3 */}
        <div className="bg-[#121418] border border-zinc-800/80 rounded-2xl p-4 sm:p-5 mb-8 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Keyword
              </label>
              <Input
                placeholder="Barista, accountant…"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 h-11 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                District
              </label>
              <Select
                value={district}
                onValueChange={(v) => setDistrict(v === "all" ? "" : v)}
              >
                <SelectTrigger className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 h-11 rounded-xl">
                  <SelectValue placeholder="All 9 districts" />
                </SelectTrigger>
                <SelectContent className="bg-[#121418] border-zinc-800 text-zinc-200">
                  <SelectItem value="all">All 9 districts</SelectItem>
                  {(options?.districts ?? []).map((d) => (
                    <SelectItem key={d.slug} value={d.slug}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Type
              </label>
              <Select
                value={jobType}
                onValueChange={(v) => setJobType(v === "all" ? "" : v)}
              >
                <SelectTrigger className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 h-11 rounded-xl">
                  <SelectValue placeholder="Any type" />
                </SelectTrigger>
                <SelectContent className="bg-[#121418] border-zinc-800 text-zinc-200">
                  <SelectItem value="all">Any type</SelectItem>
                  {JOB_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Button className="w-full bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold h-11 rounded-xl transition-all">
                Search jobs
              </Button>
            </div>
          </div>
        </div>

        {/* Master-Detail Split Screen matching Image 3 */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 rounded-full border-2 border-[#fc6602] border-t-transparent animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <div className="bg-[#121418] border border-zinc-800 rounded-2xl p-12 text-center">
            <Briefcase className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-white">
              No jobs found
            </h2>
            <p className="text-zinc-400">
              Try adjusting your filters or search terms.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-zinc-400">
              {list.length} open {list.length === 1 ? "role" : "roles"}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Job Cards List */}
              <div className="lg:col-span-5 space-y-3">
                {list.map((job) => (
                  <Link
                    key={job.id}
                    to={`/jobs/${job.slug}`}
                    className="block bg-[#121418] border border-zinc-800/90 hover:border-zinc-700 rounded-2xl p-4 transition-all shadow-sm group"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-orange-950/40 border border-orange-500/20 text-[#fc6602] flex items-center justify-center font-bold text-base shrink-0">
                        {job.business_name
                          ? job.business_name.charAt(0).toUpperCase()
                          : "H"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-sm text-white group-hover:text-[#fc6602] transition-colors truncate">
                            {job.title}
                          </h3>
                          <span className="text-[11px] text-zinc-400 shrink-0">
                            {timeAgo(job.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                          {job.business_name} ·{" "}
                          {job.district_slug.replace(/-/g, " ")}
                        </p>
                        <div className="flex items-center gap-2 mt-2.5">
                          <span className="text-[11px] font-medium bg-zinc-800/80 text-zinc-300 px-2.5 py-0.5 rounded-md">
                            {jobTypeLabel(job.job_type)}
                          </span>
                          <span className="text-[11px] font-semibold text-orange-400">
                            {formatSalary(job)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Right Column: First / Selected Job Preview Card */}
              {list[0] && (
                <div className="lg:col-span-7 bg-[#121418] border border-zinc-800/90 rounded-2xl p-6 sm:p-7 shadow-sm sticky top-24">
                  <h2 className="text-2xl font-extrabold text-white">
                    {list[0].title}
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    <span className="text-orange-400 font-medium">
                      {list[0].business_name}
                    </span>{" "}
                    · {list[0].district_slug.replace(/-/g, " ")} ·{" "}
                    {jobTypeLabel(list[0].job_type)}
                  </p>

                  <div className="grid grid-cols-2 gap-3 bg-[#0b0c0e] border border-zinc-800/70 rounded-xl p-4 my-5">
                    <div>
                      <span className="block text-xs text-zinc-400">
                        Salary
                      </span>
                      <span className="block text-base font-bold text-zinc-100 mt-0.5">
                        {formatSalary(list[0])}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-zinc-400">
                        Apply by
                      </span>
                      <span className="block text-base font-bold text-zinc-100 mt-0.5">
                        30 Nov 2026
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                    {list[0].description ||
                      "Join our team in Mauritius. We provide competitive salary, great work environment and growth opportunities."}
                  </p>

                  <div className="border-t border-zinc-800/80 pt-5">
                    <Link
                      to={`/jobs/${list[0].slug}`}
                      className="inline-flex items-center justify-center bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold text-sm px-6 py-3 rounded-xl transition-colors shadow-sm"
                    >
                      View & apply for this role →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
        {postConfig && (
          <FormPopup
            open={postOpen}
            onOpenChange={setPostOpen}
            config={postConfig}
          />
        )}
      </div>
    </div>
  );
}

export default JobsPage;
