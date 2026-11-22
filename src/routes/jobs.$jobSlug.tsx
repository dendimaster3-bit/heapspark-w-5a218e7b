import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useParams, Link } from "@/lib/router-compat";
import { MapPin, Briefcase, ArrowLeft, Upload, Building2 } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  getJobBySlug,
  applyToJobFn,
  jobTypeLabel,
  formatSalary,
  type JobWithBusiness,
} from "@/lib/jobs.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/jobs/$jobSlug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ["job", params.jobSlug],
      queryFn: () => getJobBySlug({ data: { slug: params.jobSlug } }),
      staleTime: 1000 * 60,
    });
    if (!data) throw notFound();
  },
  component: JobDetailPage,
});

function JobDetailPage() {
  const { jobSlug } = useParams();
  const { session } = useAuthSession();
  const queryClient = useQueryClient();
  const fetchJob = useServerFn(getJobBySlug);
  const apply = useServerFn(applyToJobFn);
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobSlug],
    queryFn: () => fetchJob({ data: { slug: jobSlug! } }),
    enabled: !!jobSlug,
    staleTime: 1000 * 60,
  });

  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error("Please sign in to apply.");
      if (!job) throw new Error("Job not found.");
      if (!selectedFile) throw new Error("Please attach your CV.");
      if (selectedFile.size > 5 * 1024 * 1024)
        throw new Error("CV must be 5 MB or smaller.");
      if (selectedFile.type !== "application/pdf")
        throw new Error("CV must be a PDF file.");

      setUploading(true);
      const path = `cvs/${session.user.id}/${job.id}/${Date.now()}-${selectedFile.name.replace(/\s+/g, "-")}`;
      const { error: upErr } = await supabase.storage
        .from("cvs")
        .upload(path, selectedFile, { contentType: "application/pdf" });
      setUploading(false);
      if (upErr) throw new Error(`CV upload failed: ${upErr.message}`);

      return apply({
        data: {
          job_id: job.id,
          note: note || undefined,
          cv_path: path,
          whatsapp_number: whatsappNumber.trim() || undefined,
        },
      });
    },
    onSuccess: () => {
      toast.success("Application submitted!");
      setSelectedFile(null);
      setNote("");
      setWhatsappNumber("");
      if (fileRef.current) fileRef.current.value = "";
      queryClient.invalidateQueries({ queryKey: ["job", jobSlug] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="container py-24 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const jobRow = job as JobWithBusiness | null | undefined;

  if (!jobRow) {
    return (
      <div className="container py-24 text-center">
        <SEOHead
          title="Job not found | Heapspark"
          description="This job could not be found."
          noIndex
        />
        <h1 className="text-2xl font-bold mb-4">Job not found</h1>
        <p className="text-muted-foreground mb-6">
          This job may have been removed or is no longer accepting applications.
        </p>
        <Button asChild>
          <Link to="/jobs">Browse all jobs</Link>
        </Button>
      </div>
    );
  }

  const isOpen = jobRow.status === "open";

  return (
    <div className="container py-10 max-w-4xl">
      <SEOHead
        title={`${jobRow.title} at ${jobRow.business_name} | Heapspark Jobs`}
        description={`Apply for ${jobRow.title} at ${jobRow.business_name} in ${jobRow.district_slug.replace(/-/g, " ")}. ${jobTypeLabel(jobRow.job_type)}.`}
        canonical={`/jobs/${jobRow.slug}`}
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: jobRow.title,
          description: jobRow.description,
          hiringOrganization: {
            "@type": "Organization",
            name: jobRow.business_name,
          },
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressRegion: jobRow.district_slug.replace(/-/g, " "),
              addressCountry: "MU",
            },
          },
          employmentType: jobRow.job_type,
        }}
      />
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            {jobRow.business_logo ? (
              <img
                src={jobRow.business_logo}
                alt={jobRow.business_name}
                className="w-14 h-14 rounded-xl object-cover bg-muted shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shrink-0">
                {jobRow.business_name.charAt(0)}
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{jobRow.title}</h1>
              <Link
                to={`/business/${jobRow.business_slug}`}
                className="text-primary hover:underline text-sm flex items-center gap-1 mt-1"
              >
                <Building2 className="w-4 h-4" /> {jobRow.business_name}
              </Link>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />{" "}
                  {jobRow.district_slug.replace(/-/g, " ")}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />{" "}
                  {jobTypeLabel(jobRow.job_type)}
                </span>
                <span>{formatSalary(jobRow)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Job description</h2>
            <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {jobRow.description}
            </p>
          </section>

          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Apply for this job</h2>
              {!isOpen ? (
                <p className="text-muted-foreground">
                  This job is no longer accepting applications.
                </p>
              ) : !session ? (
                <div className="space-y-3">
                  <p className="text-muted-foreground">
                    Please sign in to apply for this job.
                  </p>
                  <Button onClick={() => setAuthOpen(true)}>
                    Sign in / Sign up
                  </Button>
                  <AuthDialog
                    open={authOpen}
                    onOpenChange={setAuthOpen}
                    defaultMode="signup"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      CV (PDF, max 5 MB) *
                    </label>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="application/pdf"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] ?? null)
                      }
                      className="text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground file:font-medium file:cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      WhatsApp number (optional)
                    </label>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="e.g. +230 5123 4567"
                      className="w-full px-3 py-2 text-sm rounded-md border border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Allows the employer to reach out to you directly via
                      WhatsApp regarding your application.
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Note to employer (optional)
                    </label>
                    <Textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Briefly introduce yourself…"
                      maxLength={2000}
                      rows={4}
                    />
                  </div>
                  <Button
                    onClick={() => applyMutation.mutate()}
                    disabled={
                      applyMutation.isPending || uploading || !selectedFile
                    }
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploading
                      ? "Uploading CV…"
                      : applyMutation.isPending
                        ? "Submitting…"
                        : "Submit application"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">Job details</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Type</dt>
                  <dd>{jobTypeLabel(jobRow.job_type)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd>{jobRow.district_slug.replace(/-/g, " ")}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Salary</dt>
                  <dd>{formatSalary(jobRow)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>{isOpen ? "Open" : "Closed"}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          {(jobRow.contact_email || jobRow.contact_whatsapp) && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">Contact information</h3>
                <div className="space-y-2 text-sm">
                  {jobRow.contact_email && (
                    <a
                      href={`mailto:${jobRow.contact_email}`}
                      className="flex items-center gap-2 text-primary hover:underline"
                    >
                      <span className="text-muted-foreground">Email:</span>
                      {jobRow.contact_email}
                    </a>
                  )}
                  {jobRow.contact_whatsapp && (
                    <a
                      href={`https://wa.me/${jobRow.contact_whatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-emerald-600 hover:underline"
                    >
                      <span className="text-muted-foreground">WhatsApp:</span>
                      {jobRow.contact_whatsapp}
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to={`/business/${jobRow.business_slug}`}>
              <Building2 className="w-4 h-4 mr-2" /> View business profile
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default JobDetailPage;
