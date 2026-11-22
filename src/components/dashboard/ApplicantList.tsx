import { useState } from "react";
import {
  Download,
  MessageCircle,
  Mail,
  Phone,
  Calendar,
  Eye,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import type { ApplicantRow } from "@/lib/jobs.types";

export const APP_STATUSES = ["new", "shortlisted", "rejected", "hired"];

export const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-500",
  shortlisted: "bg-amber-500/10 text-amber-500",
  rejected: "bg-red-500/10 text-red-500",
  hired: "bg-emerald-500/10 text-emerald-500",
};

export function ApplicantList({
  applicants,
  onStatusChange,
}: {
  applicants: ApplicantRow[];
  onStatusChange: (applicationId: string, status: string) => void;
}) {
  const [selectedApplicant, setSelectedApplicant] =
    useState<ApplicantRow | null>(null);

  if (applicants.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        No applications yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {applicants.map((a) => {
        const whatsapp = a.whatsapp_number || a.applicant_phone || null;
        const cleanNumber = whatsapp ? whatsapp.replace(/[^0-9]/g, "") : null;
        const whatsappLink = cleanNumber
          ? `https://wa.me/${cleanNumber}`
          : null;

        return (
          <div
            key={a.id}
            className="rounded-lg border bg-card/60 p-4 transition-colors hover:border-primary/40 flex items-start justify-between gap-4 flex-wrap"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <p className="font-semibold text-base">
                  {a.applicant_name ?? "Applicant"}
                </p>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                    STATUS_COLORS[a.status] || "bg-muted text-muted-foreground"
                  }`}
                >
                  {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(a.created_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              {/* Contact info badges */}
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground flex-wrap">
                {a.whatsapp_number ? (
                  <a
                    href={`https://wa.me/${a.whatsapp_number.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-500 font-medium hover:underline bg-emerald-500/10 px-2 py-0.5 rounded"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp:{" "}
                    {a.whatsapp_number}
                  </a>
                ) : a.applicant_phone ? (
                  <a
                    href={`https://wa.me/${a.applicant_phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-500 font-medium hover:underline bg-emerald-500/10 px-2 py-0.5 rounded"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Phone:{" "}
                    {a.applicant_phone}
                  </a>
                ) : null}

                {a.applicant_email && (
                  <a
                    href={`mailto:${a.applicant_email}`}
                    className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" /> {a.applicant_email}
                  </a>
                )}
              </div>

              {/* Note preview */}
              {a.note && (
                <div className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-md border border-border/40">
                  <span className="font-medium text-foreground block mb-0.5">
                    Note:
                  </span>
                  <p className="line-clamp-2 whitespace-pre-wrap">{a.note}</p>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1.5"
                  onClick={() => setSelectedApplicant(a)}
                >
                  <Eye className="w-3.5 h-3.5" /> View full profile
                </Button>
                {a.cv_url && (
                  <a
                    href={a.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                  >
                    <Download className="w-3.5 h-3.5" /> Download CV
                  </a>
                )}
                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-emerald-500 hover:underline font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp chat
                  </a>
                )}
              </div>
            </div>

            {/* Status change select */}
            <div className="flex flex-col items-end gap-1.5">
              <Label className="text-[11px] text-muted-foreground uppercase tracking-wide">
                Status
              </Label>
              <Select
                value={a.status}
                onValueChange={(v) => onStatusChange(a.id, v)}
              >
                <SelectTrigger className="w-36 h-9 text-xs">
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
          </div>
        );
      })}

      {/* Applicant Detail Dialog */}
      <Dialog
        open={!!selectedApplicant}
        onOpenChange={(open) => !open && setSelectedApplicant(null)}
      >
        {selectedApplicant && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                Applicant Details
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-muted/40 border">
                <div>
                  <h3 className="font-semibold text-lg">
                    {selectedApplicant.applicant_name ?? "Applicant"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Applied for: {selectedApplicant.job_title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Date:{" "}
                    {new Date(selectedApplicant.created_at).toLocaleDateString(
                      "en-GB",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </p>
                </div>
                <div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium inline-block ${
                      STATUS_COLORS[selectedApplicant.status] ||
                      "bg-muted text-muted-foreground"
                    }`}
                  >
                    {selectedApplicant.status.charAt(0).toUpperCase() +
                      selectedApplicant.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  {selectedApplicant.whatsapp_number && (
                    <div className="flex items-center gap-2 p-2.5 rounded-md border bg-card">
                      <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-muted-foreground">
                          WhatsApp
                        </p>
                        <a
                          href={`https://wa.me/${selectedApplicant.whatsapp_number.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-emerald-500 hover:underline truncate block"
                        >
                          {selectedApplicant.whatsapp_number}
                        </a>
                      </div>
                    </div>
                  )}
                  {selectedApplicant.applicant_phone &&
                    !selectedApplicant.whatsapp_number && (
                      <div className="flex items-center gap-2 p-2.5 rounded-md border bg-card">
                        <Phone className="w-4 h-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-muted-foreground">
                            Phone
                          </p>
                          <a
                            href={`tel:${selectedApplicant.applicant_phone}`}
                            className="text-xs font-medium hover:underline truncate block"
                          >
                            {selectedApplicant.applicant_phone}
                          </a>
                        </div>
                      </div>
                    )}
                  {selectedApplicant.applicant_email && (
                    <div className="flex items-center gap-2 p-2.5 rounded-md border bg-card">
                      <Mail className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-muted-foreground">
                          Email
                        </p>
                        <a
                          href={`mailto:${selectedApplicant.applicant_email}`}
                          className="text-xs font-medium hover:underline truncate block"
                        >
                          {selectedApplicant.applicant_email}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Note / Cover Letter */}
              {selectedApplicant.note && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Note from candidate
                  </h4>
                  <div className="p-3 rounded-md bg-muted/30 border text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedApplicant.note}
                  </div>
                </div>
              )}

              {/* CV Download */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Resume / CV
                </h4>
                {selectedApplicant.cv_url ? (
                  <div className="flex items-center justify-between p-3 rounded-md border bg-card">
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="w-4 h-4 text-primary" />
                      <span>Applicant CV (PDF)</span>
                    </div>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="gap-1.5 h-8 text-xs"
                    >
                      <a
                        href={selectedApplicant.cv_url}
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

              {/* Status Update & Quick WhatsApp inside dialog */}
              <div className="pt-3 border-t flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Update status:
                  </span>
                  <Select
                    value={selectedApplicant.status}
                    onValueChange={(v) => {
                      onStatusChange(selectedApplicant.id, v);
                      setSelectedApplicant({ ...selectedApplicant, status: v });
                    }}
                  >
                    <SelectTrigger className="w-32 h-8 text-xs">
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
                {(selectedApplicant.whatsapp_number ||
                  selectedApplicant.applicant_phone) && (
                  <Button
                    asChild
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 h-8 text-xs"
                  >
                    <a
                      href={`https://wa.me/${(selectedApplicant.whatsapp_number || selectedApplicant.applicant_phone || "").replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Chat on WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
