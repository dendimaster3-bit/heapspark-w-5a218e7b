import { useState } from "react";
import { Check, Copy, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmbedBlock({
  label,
  code,
  link = false,
}: {
  label: string;
  code: string;
  link?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  function copy() {
    if (!code) return;
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs gap-1"
          onClick={copy}
          disabled={!code}
        >
          {copied ? (
            <Check className="w-3 h-3" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      {link ? (
        <a
          href={code}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-primary hover:underline break-all"
        >
          <LinkIcon className="w-3 h-3 shrink-0" /> {code}
        </a>
      ) : (
        <pre className="text-xs bg-muted/50 border rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-all">
          {code || "Create a showcase to generate embed code."}
        </pre>
      )}
    </div>
  );
}
