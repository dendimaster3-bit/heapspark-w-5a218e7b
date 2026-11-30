/**
 * Reusable admin view for form_submissions filtered by form type(s).
 * Used by the per-section admin pages (For sale, Jobs, Smart website,
 * Advertise, Contact) instead of the old unified Forms inbox.
 *
 * Features:
 * - Fetches submissions by one or more form types
 * - Per-form-type detail expansion with human-readable field labels
 * - CSV export of the filtered set
 * - Approve / reject actions (optional)
 */
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getSubmissionsByTypes,
  approveFormSubmission,
  rejectFormSubmission,
  type FormSubmissionRow,
} from "@/lib/form-submissions.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Check,
  X,
  Loader2,
  Download,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  list_business: "List business",
  job_post: "Job post",
  job_apply: "Job application",
  sale_post: "Sale listing",
  sale_enquiry: "Sale enquiry",
  launchpad_submit: "Launchpad",
  business_enquiry: "Business enquiry",
  advertise: "Advertise",
  smart_website: "Smart website",
  partner_slot: "Partner slot",
  barter: "Barter deal",
  add_business: "Add business",
  claim_business: "Claim business",
  contact: "Contact",
};

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  approved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  rejected: "bg-red-500/15 text-red-400 border-red-500/30",
  spam: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

const FIELD_LABELS: Record<string, Record<string, string>> = {
  sale_post: {
    businessName: "Business name",
    category: "Category",
    district: "District",
    locality: "Locality",
    price: "Asking price",
    whatsapp: "WhatsApp number",
    contactEmail: "Contact email",
    description: "Description",
    title: "Title",
    industry: "Industry",
  },
  sale_enquiry: {
    name: "Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
    listing: "Listing",
  },
  job_post: {
    title: "Job title",
    businessName: "Business name",
    category: "Category",
    location: "Location",
    type: "Type",
    salary: "Salary",
    whatsapp: "WhatsApp number",
    contactEmail: "Contact email",
    description: "Description",
    requirements: "Requirements",
  },
  job_apply: {
    name: "Applicant name",
    email: "Email",
    phone: "Phone",
    whatsapp: "WhatsApp number",
    message: "Message",
    jobId: "Job ID",
  },
  smart_website: {
    businessName: "Business name",
    contactName: "Contact name",
    email: "Email",
    phone: "Phone",
    pages: "Pages needed",
    features: "Features",
  },
  advertise: {
    business_name: "Business name",
    contact_name: "Contact name",
    email: "Email",
    phone: "Phone",
    category: "Category",
    product: "Product",
    notes: "Notes",
    pitch: "Pitch",
    tagline: "Tagline",
  },
  contact: {
    name: "Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
    feedback_type: "Type",
    title: "Title",
    body: "Body",
  },
  business_enquiry: {
    name: "Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
  },
};

function fieldLabel(formType: string, key: string): string {
  return FIELD_LABELS[formType]?.[key] ?? key.replace(/_/g, " ");
}

function csvEscape(val: unknown): string {
  const s = val == null ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function buildCsv(subs: FormSubmissionRow[]): string {
  const dataKeys = Array.from(
    new Set(subs.flatMap((s) => Object.keys(s.data ?? {}))),
  );
  const header = [
    "submission_id",
    "form_type",
    "status",
    "created_at",
    "reject_reason",
    "business_id",
    "user_id",
    ...dataKeys.map((k) => `data.${k}`),
  ];
  const rows = subs.map((s) => {
    const d = (s.data ?? {}) as Record<string, unknown>;
    return [
      s.id,
      s.form_type,
      s.status,
      s.created_at,
      s.reject_reason ?? "",
      s.business_id ?? "",
      s.user_id ?? "",
      ...dataKeys.map((k) => csvEscape(d[k])),
    ].join(",");
  });
  return [header.join(","), ...rows].join("\n");
}

function formatValue(val: unknown): string {
  if (val == null || val === "") return "—";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  return String(val);
}

export interface AdminSubmissionsViewProps {
  /** One or more form_type values to fetch. */
  types: string[];
  /** Title for the CSV download filename. */
  exportName: string;
  /** Whether to show Approve / Reject actions (default true). */
  showActions?: boolean;
  /** Extra header content (e.g. a status filter or info line). */
  extraHeader?: React.ReactNode;
}

export function AdminSubmissionsView({
  types,
  exportName,
  showActions = true,
  extraHeader,
}: AdminSubmissionsViewProps) {
  const queryClient = useQueryClient();
  const fetchSubs = useServerFn(getSubmissionsByTypes);
  const approveFn = useServerFn(approveFormSubmission);
  const rejectFn = useServerFn(rejectFormSubmission);

  const [statusFilter, setStatusFilter] = useState("all");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const queryKey = ["admin-submissions", types.join(",")];
  const { data: allSubs, isLoading } = useQuery({
    queryKey,
    queryFn: () => fetchSubs({ data: { types } }),
    staleTime: 1000 * 30,
  });

  const subs = (allSubs ?? []) as FormSubmissionRow[];

  const filtered = subs.filter((s) => {
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    return true;
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => approveFn({ data: { submissionId: id } }),
    onSuccess: () => {
      toast.success("Submission approved.");
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) =>
      rejectFn({ data: { submissionId: id, reason: rejectReason } }),
    onSuccess: () => {
      toast.success("Submission rejected.");
      setRejectingId(null);
      setRejectReason("");
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function handleExportCsv() {
    if (filtered.length === 0) {
      toast.error("No submissions to export.");
      return;
    }
    const csv = buildCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportName}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} submissions.`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="w-40">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-muted-foreground flex items-center">
            {filtered.length} submission{filtered.length === 1 ? "" : "s"}
          </div>
          {extraHeader}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          className="gap-1.5"
        >
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No submissions match these filters.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => {
            const isExpanded = expandedId === s.id;
            const entries = Object.entries(s.data ?? {});
            return (
              <Card key={s.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1 min-w-0">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : s.id)}
                        className="flex items-center gap-2 flex-wrap mb-1 text-left"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                        )}
                        <span className="font-semibold text-sm">
                          {TYPE_LABELS[s.form_type] ?? s.form_type}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${STATUS_COLORS[s.status] ?? ""}`}
                        >
                          {s.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(s.created_at).toLocaleDateString("en-MU", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </button>

                      {isExpanded ? (
                        <div className="mt-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                            {entries.length === 0 ? (
                              <span className="text-xs text-muted-foreground">
                                No additional data.
                              </span>
                            ) : (
                              entries.map(([k, v]) => (
                                <div key={k} className="flex flex-col gap-0.5">
                                  <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground/70">
                                    {fieldLabel(s.form_type, k)}
                                  </span>
                                  <span className="text-sm text-foreground/90 break-words whitespace-pre-wrap">
                                    {formatValue(v)}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground truncate pl-6">
                          {entries
                            .slice(0, 3)
                            .map(
                              ([k, v]) =>
                                `${fieldLabel(s.form_type, k)}: ${formatValue(v)}`,
                            )
                            .join("  ·  ")}
                          {entries.length > 3 &&
                            `  · +${entries.length - 3} more`}
                        </div>
                      )}
                    </div>
                  </div>

                  {showActions && s.status === "new" && (
                    <div className="flex items-center gap-2 pt-2 border-t border-border/60">
                      <Button
                        size="sm"
                        onClick={() => approveMutation.mutate(s.id)}
                        disabled={approveMutation.isPending}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRejectingId(s.id);
                          setRejectReason("");
                        }}
                      >
                        <X className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                    </div>
                  )}

                  {showActions && rejectingId === s.id && (
                    <div className="mt-3 pt-3 border-t border-border/60 space-y-2">
                      <Textarea
                        placeholder="Reason for rejection…"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={
                            !rejectReason.trim() || rejectMutation.isPending
                          }
                          onClick={() => rejectMutation.mutate(s.id)}
                        >
                          Confirm reject
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setRejectingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
