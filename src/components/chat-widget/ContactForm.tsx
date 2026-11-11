import { useState } from "react";
import type { ChatState, ContactField } from "@/lib/chat-widget-types";

type Props = {
  state: ChatState;
  onSubmit: (
    values: Record<string, string>,
    consentGiven: boolean,
  ) => Promise<void>;
  variant?: "full" | "inline";
};

export function ContactForm({ state, onSubmit, variant = "full" }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [consentGiven, setConsentGiven] = useState(false);

  const fields: ContactField[] = state.config?.contactForm?.fields || [];
  const compliance = state.config?.compliance || {};
  const submitted = state.contactFormSubmitted;

  if (submitted && variant === "full") {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center gap-2">
        <span className="text-3xl">✅</span>
        <p className="text-sm font-medium">
          Thank you! We'll be in touch soon.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing: string[] = [];
    for (const f of fields) {
      if (f.required && !values[f.value]) missing.push(f.label);
    }
    if (missing.length) {
      setErrors(missing);
      return;
    }
    setErrors([]);
    await onSubmit(values, consentGiven);
  };

  const isInline = variant === "inline";

  return (
    <form
      onSubmit={handleSubmit}
      className={isInline ? "flex flex-col gap-2" : "flex flex-col gap-3"}
    >
      {fields.map((field) => (
        <div key={field.value}>
          {!isInline && (
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </label>
          )}
          {field.dataType === "TEXTAREA" ? (
            <textarea
              name={field.value}
              required={field.required}
              placeholder={isInline ? field.label : field.placeholder}
              value={values[field.value] || ""}
              onChange={(e) =>
                setValues((v) => ({ ...v, [field.value]: e.target.value }))
              }
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          ) : (
            <input
              type={
                field.dataType === "EMAIL"
                  ? "email"
                  : field.dataType === "PHONE"
                    ? "tel"
                    : "text"
              }
              name={field.value}
              required={field.required}
              placeholder={isInline ? field.label : field.placeholder}
              value={values[field.value] || ""}
              onChange={(e) =>
                setValues((v) => ({ ...v, [field.value]: e.target.value }))
              }
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          )}
        </div>
      ))}
      {compliance.showConsentCheckbox && (
        <label className="flex items-start gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-0.5"
          />
          <span>{compliance.consentText}</span>
        </label>
      )}
      {errors.length > 0 && (
        <div className="text-xs text-destructive">
          Required: {errors.join(", ")}
        </div>
      )}
      <button
        type="submit"
        disabled={state.requestState === "in_progress"}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {state.requestState === "in_progress" ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
