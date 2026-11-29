/**
 * Admin Forms Inbox — shows all form_submissions with filters by type/status.
 * Bulk approve/reject. On approve, publishes the record (job_post, sale_post,
 * launchpad_submit) or forwards enquiries to the business owner.
 *
 * Features:
 * - CSV export of filtered submissions
 * - New-submissions count badge
 * - Per-form-type detail expansion with human-readable field labels
 */
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getPendingFormSubmissions,
  approveFormSubmission,
  rejectFormSubmission,
  getNewFormSubmissionsCount,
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
  Inbox,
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

// Human-readable field labels per form type.
const FIELD_LABELS: Record<string, Record<string, string>> = {
  list_business: {
    businessName: "Business name",
    contactName: "Contact name",
    email: "Email",
    phone: "Phone",
    category: "Category",
    district: "District",
    locality: "Locality",
    address: "Address",
    plan: "Plan",
    billing: "Billing cycle",
    referralCode: "Referral code",
    extras: "Extras",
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
  sale_post: {
    businessName: "Business name",
    category: "Category",
    district: "District",
    locality: "Locality",
    price: "Asking price",
    whatsapp: "WhatsApp number",
    contactEmail: "Contact email",
    description: "Description",
  },
  sale_enquiry: {
    name: "Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
  },
  launchpad_submit: {
    businessName: "Business name",
    productName: "Product/service name",
    category: "Category",
    launchDate: "Launch date",
    whatsapp: "WhatsApp number",
    contactEmail: "Contact email",
    description: "Description",
  },
  business_enquiry: {
    name: "Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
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
  smart_website: {
    businessName: "Business name",
    contactName: "Contact name",
    email: "Email",
    phone: "Phone",
    pages: "Pages needed",
    features: "Features",
  },
  partner_slot: {
    name: "Name",
    businessName: "Business name",
    email: "Email",
    phone: "Phone / WhatsApp",
    category: "Category",
    subcategory: "Subcategory",
    website: "Website / social",
    goals: "Goals",
  },
  barter: {
    name: "Name",
    businessName: "Business name",
    email: "Email",
    phone: "Phone / WhatsApp",
    offer: "What you offer",
    estimatedValue: "Estimated value (Rs)",
    frequency: "How often",
    wantInReturn: "What you want in return",
  },
  add_business: {
    name: "Business name",
    category: "Category",
    subcategory: "Subcategory",
    district: "District",
    locality: "Locality",
    address: "Address",
    whatsapp: "WhatsApp / Phone",
    website: "Website / Facebook",
    isOwnBusiness: "Is my own business",
  },
  claim_business: {
    name: "Name",
    email: "Email",
    phone: "Phone",
    brn: "Business Registration Number",
    bestPhone: "Best phone to call",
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
  const header = [
    "submission_id",
    "form_type",
    "status",
    "created_at",
    "reject_reason",
    "business_id",
    "user_id",
    ...Array.from(new Set(subs.flatMap((s) => Object.keys(s.data ?? {})))).map(
      (k) => `data.${k}`,
    ),
  ];
  const dataKeys = header.slice(7).map((h) => h.replace(/^data\./, ""));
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

export function AdminFormsInboxDashboard() {
  const queryClient = useQueryClient();
  const fetchSubs = useServerFn(getPendingFormSubmissions);
  const approveFn = useServerFn(approveFormSubmission);
  const rejectFn = useServerFn(rejectFormSubmission);
  const fetchCount = useServerFn(getNewFormSubmissionsCount);

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("new");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: allSubs, isLoading } = useQuery({
    queryKey: ["admin-form-submissions"],
    queryFn: () => fetchSubs(),
    staleTime: 1000 * 30,
  });

  const { data: newCount } = useQuery({
    queryKey: ["admin-form-submissions-new-count"],
    queryFn: () => fetchCount(),
    staleTime: 1000 * 60,
  });

  const subs = (allSubs ?? []) as FormSubmissionRow[];

  const filtered = subs.filter((s) => {
    if (typeFilter !== "all" && s.form_type !== typeFilter) return false;
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    return true;
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => approveFn({ data: { submissionId: id } }),
    onSuccess: () => {
      toast.success("Submission approved.");
      queryClient.invalidateQueries({
        queryKey: ["admin-form-submissions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["admin-form-submissions-new-count"],
      });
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
      queryClient.invalidateQueries({
        queryKey: ["admin-form-submissions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["admin-form-submissions-new-count"],
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const formTypes = Array.from(new Set(subs.map((s) => s.form_type)));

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
    a.download = `form-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} submissions.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Inbox className="w-6 h-6 text-primary" /> Forms inbox
            {(newCount ?? 0) > 0 && (
              <span className="inline-flex items-center justify-center rounded-md bg-[#fc6602] px-2 py-0.5 text-xs font-bold text-white">
                {newCount}
              </span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            All form submissions from the site. Approve to publish or forward,
            reject with a reason.
          </p>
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

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="w-48">
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Form type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {formTypes.map((t) => (
                <SelectItem key={t} value={t}>
                  {TYPE_LABELS[t] ?? t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
      </div>

      {/* Submissions */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Inbox className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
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
                        /* Full detail: nicely labeled grid */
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
                        /* Collapsed: quick summary line */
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

                  {s.status === "new" && (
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
                        onClick={() =>
                          setRejectingId(rejectingId === s.id ? null : s.id)
                        }
                      >
                        <X className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                      {approveMutation.isPending && (
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      )}
                    </div>
                  )}

                  {rejectingId === s.id && (
                    <div className="mt-3 space-y-2">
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
                          onClick={() => {
                            setRejectingId(null);
                            setRejectReason("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {s.status === "rejected" && s.reject_reason && (
                    <p className="text-xs text-red-400/80 mt-2 pt-2 border-t border-border/60">
                      Rejected: {s.reject_reason}
                    </p>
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
