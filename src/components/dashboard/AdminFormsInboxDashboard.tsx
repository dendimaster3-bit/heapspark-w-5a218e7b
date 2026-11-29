/**
 * Admin Forms Inbox — shows all form_submissions with filters by type/status.
 * Bulk approve/reject. On approve, publishes the record (job_post, sale_post,
 * launchpad_submit) or forwards enquiries to the business owner.
 */
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getPendingFormSubmissions,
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
import { Inbox, Check, X, Loader2 } from "lucide-react";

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

export function AdminFormsInboxDashboard() {
  const queryClient = useQueryClient();
  const fetchSubs = useServerFn(getPendingFormSubmissions);
  const approveFn = useServerFn(approveFormSubmission);
  const rejectFn = useServerFn(rejectFormSubmission);

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("new");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data: allSubs, isLoading } = useQuery({
    queryKey: ["admin-form-submissions"],
    queryFn: () => fetchSubs(),
    staleTime: 1000 * 30,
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
      queryClient.invalidateQueries({ queryKey: ["admin-form-submissions"] });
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
      queryClient.invalidateQueries({ queryKey: ["admin-form-submissions"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const formTypes = Array.from(new Set(subs.map((s) => s.form_type)));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Inbox className="w-6 h-6 text-primary" /> Forms inbox
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All form submissions from the site. Approve to publish or forward,
          reject with a reason.
        </p>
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
          {filtered.map((s) => (
            <Card key={s.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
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
                    </div>
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      {Object.entries(s.data as Record<string, unknown>)
                        .slice(0, 6)
                        .map(([k, v]) => (
                          <div key={k}>
                            <span className="text-muted-foreground/70">
                              {k}:
                            </span>{" "}
                            <span className="text-foreground/80">
                              {String(v).slice(0, 100)}
                            </span>
                          </div>
                        ))}
                    </div>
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
          ))}
        </div>
      )}
    </div>
  );
}
