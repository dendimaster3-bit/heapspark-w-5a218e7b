/**
 * Reusable pop-up form component for all Heapspark form types.
 * Full screen on mobile, centered dialog on desktop.
 */
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  submitForm,
  submitFormGuest,
  type FormType,
} from "@/lib/form-submissions.functions";
import { submitCrmForm } from "@/lib/crm";
import { useAuthSession } from "@/hooks/use-auth-session";

export interface FormPopupField {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select" | "hidden";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  defaultValue?: string;
}

export interface FormPopupConfig {
  formType: FormType;
  title: string;
  description?: string;
  fields: FormPopupField[];
  businessId?: string;
  thankYouMessage?: string;
  requiresAuth?: boolean;
}

export function FormPopup({
  open,
  onOpenChange,
  config,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: FormPopupConfig;
}) {
  const { user } = useAuthSession();
  const [values, setValues] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submit = useServerFn(submitForm);
  const submitGuest = useServerFn(submitFormGuest);
  const requiresAuth = config.requiresAuth ?? true;

  function reset() {
    setValues({});
    setHoneypot("");
    setSubmitting(false);
    setSubmitted(false);
  }

  function handleClose(open: boolean) {
    if (!open) reset();
    onOpenChange(open);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Build data payload
      const payload: Record<string, unknown> = {};
      for (const f of config.fields) {
        if (f.type === "hidden") {
          payload[f.name] = f.defaultValue ?? "";
        } else {
          payload[f.name] = values[f.name] ?? "";
        }
      }

      const useGuest = !requiresAuth || (!user && !requiresAuth);
      if (useGuest && !user) {
        await submitGuest({
          data: {
            formType: config.formType,
            businessId: config.businessId ?? null,
            data: payload,
            honeypot,
          },
        });
      } else {
        await submit({
          data: {
            formType: config.formType,
            businessId: config.businessId ?? null,
            data: payload,
            honeypot,
          },
        });
      }

      // Fire-and-forget CRM tracking
      try {
        await submitCrmForm(
          config.formType,
          Object.entries(payload).map(([key, val]) => ({
            key,
            label: config.fields.find((f) => f.name === key)?.label ?? key,
            value: val as string | number | null | undefined,
          })),
        );
      } catch {
        /* silent */
      }

      setSubmitted(true);
      toast.success("Submitted!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-[#fc6602] mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Thank you!</h2>
            <p className="text-sm text-zinc-400 mb-6">
              {config.thankYouMessage ??
                "We've received your submission. We'll be in touch soon."}
            </p>
            <Button
              onClick={() => handleClose(false)}
              className="bg-[#fc6602] hover:bg-[#e05a02] text-white"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          {config.description && (
            <DialogDescription>{config.description}</DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot field — hidden from users */}
          <input
            type="text"
            name="website_url"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            style={{ position: "absolute", left: "-9999px", opacity: 0 }}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
          />

          {config.fields
            .filter((f) => f.type !== "hidden")
            .map((f) => (
              <div key={f.name} className="space-y-1.5">
                <Label htmlFor={f.name}>
                  {f.label}
                  {f.required && (
                    <span className="text-[#fc6602] ml-0.5">*</span>
                  )}
                </Label>
                {f.type === "textarea" ? (
                  <Textarea
                    id={f.name}
                    required={f.required}
                    placeholder={f.placeholder}
                    value={values[f.name] ?? ""}
                    onChange={(e) =>
                      setValues({ ...values, [f.name]: e.target.value })
                    }
                  />
                ) : f.type === "select" && f.options ? (
                  <select
                    id={f.name}
                    required={f.required}
                    value={values[f.name] ?? ""}
                    onChange={(e) =>
                      setValues({ ...values, [f.name]: e.target.value })
                    }
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select…</option>
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={f.name}
                    type={f.type ?? "text"}
                    required={f.required}
                    placeholder={f.placeholder}
                    value={values[f.name] ?? ""}
                    onChange={(e) =>
                      setValues({ ...values, [f.name]: e.target.value })
                    }
                  />
                )}
              </div>
            ))}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#fc6602] hover:bg-[#e05a02] text-white"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Submitting…
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
