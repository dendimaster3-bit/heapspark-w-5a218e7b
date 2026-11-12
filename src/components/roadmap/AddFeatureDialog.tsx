import { useState } from "react";
import { Plus, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface AddFeatureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessName: string;
  isPending: boolean;
  onSubmit: (data: {
    title: string;
    body?: string;
    status: "planned" | "in_progress" | "done";
    target_date?: string;
  }) => void;
}

export function AddFeatureDialog({
  open,
  onOpenChange,
  businessName,
  isPending,
  onSubmit,
}: AddFeatureDialogProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"planned" | "in_progress" | "done">(
    "planned",
  );
  const [targetDate, setTargetDate] = useState("");

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      body: body.trim() || undefined,
      status,
      target_date: targetDate.trim() || undefined,
    });
    setTitle("");
    setBody("");
    setStatus("planned");
    setTargetDate("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Rocket className="w-4 h-4 text-primary" /> Add Feature to Roadmap
          </DialogTitle>
          <DialogDescription className="text-xs">
            List the next feature or enhancement planned for {businessName}.
            Customers and visitors can upvote and comment.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <label className="text-xs font-semibold mb-1 block">
              Feature title <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g. Online reservation system, Mobile app, Loyalty points"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold mb-1 block">
              Description (optional)
            </label>
            <Textarea
              rows={3}
              placeholder="Explain what this feature will do and why it matters to your customers…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold mb-1 block">
              Target Release / Quarter (optional)
            </label>
            <Input
              placeholder="e.g. Q1 2027, Q2 2027, April 2027"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="text-sm"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Give your users an expected timeframe or quarter.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold mb-1 block">
              Initial Roadmap Status
            </label>
            <Select
              value={status}
              onValueChange={(v) =>
                setStatus(v as "planned" | "in_progress" | "done")
              }
            >
              <SelectTrigger className="text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planned">
                  Planned — Under consideration / queued
                </SelectItem>
                <SelectItem value="in_progress">
                  In Progress — Actively being built
                </SelectItem>
                <SelectItem value="done">Live — Already launched</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={isPending || !title.trim()}
            onClick={handleSubmit}
          >
            {isPending ? "Adding…" : "Add to Roadmap"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
