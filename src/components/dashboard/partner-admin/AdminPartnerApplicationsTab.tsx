import { Button } from "@/components/ui/button";
import type { PartnerAdminApplication } from "@/lib/partner.types";

interface Props {
  applications: PartnerAdminApplication[];
  isLoading: boolean;
  onApprove: (id: string) => void;
  onWaitlist: (id: string) => void;
  onReject: (id: string) => void;
  isApproving: boolean;
  isWaitlisting: boolean;
  isRejecting: boolean;
}

export function AdminPartnerApplicationsTab({
  applications,
  isLoading,
  onApprove,
  onWaitlist,
  onReject,
  isApproving,
  isWaitlisting,
  isRejecting,
}: Props) {
  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground border rounded-2xl bg-card">
        Loading applications...
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="p-12 text-center text-muted-foreground border rounded-2xl bg-card">
        No pending partner applications.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Approve to give the slot to this business. Other applications for the
        same slot move to the waitlist automatically, and the slot shows Taken
        on /partner.
      </p>

      <div className="space-y-3">
        {applications.map((app) => (
          <div
            key={app.id}
            className="bg-card border rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base text-foreground">
                  {app.business_name}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500 border border-orange-500/20">
                  {app.subcategory_name}
                </span>
                <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
                  {app.kind === "claim"
                    ? "Slot claim"
                    : app.kind === "waitlist"
                      ? "Waitlist"
                      : "New subcategory"}
                </span>
                {app.status !== "pending" && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      app.status === "approved"
                        ? "bg-green-500/10 text-green-500"
                        : app.status === "waitlisted"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {app.status}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {app.applicant_name} · {app.applicant_phone} ·{" "}
                {app.is_listed ? "Listed on Heapspark" : "Not listed yet"} ·{" "}
                {new Date(app.created_at).toLocaleDateString()}
              </p>
              {app.goals && (
                <p className="text-xs italic text-muted-foreground mt-1">
                  "{app.goals}"
                </p>
              )}
            </div>

            {app.status === "pending" && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                  onClick={() => onApprove(app.id)}
                  disabled={isApproving}
                >
                  Approve · take slot
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="font-medium"
                  onClick={() => onWaitlist(app.id)}
                  disabled={isWaitlisting}
                >
                  Waitlist
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-muted-foreground hover:text-red-500"
                  onClick={() => onReject(app.id)}
                  disabled={isRejecting}
                >
                  Reject
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
