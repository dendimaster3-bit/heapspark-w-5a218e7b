import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Search, MapPin, Briefcase, Zap } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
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
  const [keyword, setKeyword] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [jobType, setJobType] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");

  const fetchJobs = useServerFn(getPublicJobs);
  const fetchOptions = useServerFn(getJobFilterOptions);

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

  const list = (jobs ?? []) as JobWithBusiness[];

  return (
    <div className="container py-10">
      <SEOHead
        title="Jobs in Mauritius | Heapspark"
        description="Browse job openings from local Mauritian businesses. Search by keyword, district, category, job type and salary."
        canonical="/jobs"
      />
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Briefcase className="w-7 h-7 text-primary" /> Jobs in Mauritius
        </h1>
        <p className="text-muted-foreground mt-2">
          Find your next role with local businesses across the island.
        </p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by job title or keyword…"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger>
                <SelectValue placeholder="District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                {(options?.districts ?? []).map((d) => (
                  <SelectItem key={d.slug} value={d.slug}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {(options?.categories ?? []).map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={jobType} onValueChange={setJobType}>
              <SelectTrigger>
                <SelectValue placeholder="Job type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {JOB_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              placeholder="Min salary Rs"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Max salary Rs"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No jobs found</h2>
            <p className="text-muted-foreground">
              Try adjusting your filters or search terms.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {list.map((job) => (
            <Link key={job.id} to={`/jobs/${job.slug}`} className="block">
              <Card className="hover:border-primary/50 transition-colors">
                <CardContent className="p-5 flex items-start gap-4">
                  {job.business_logo ? (
                    <img
                      src={job.business_logo}
                      alt={job.business_name}
                      className="w-12 h-12 rounded-lg object-cover bg-muted shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                      {job.business_name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{job.title}</h3>
                        <p className="text-sm text-muted-foreground truncate">
                          {job.business_name}
                        </p>
                      </div>
                      {job.is_featured && (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5">
                          <Zap className="w-3 h-3 fill-primary" /> Featured
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />{" "}
                        {job.district_slug.replace(/-/g, " ")}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />{" "}
                        {jobTypeLabel(job.job_type)}
                      </span>
                      <span>{formatSalary(job)}</span>
                      <span>{timeAgo(job.created_at)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default JobsPage;
