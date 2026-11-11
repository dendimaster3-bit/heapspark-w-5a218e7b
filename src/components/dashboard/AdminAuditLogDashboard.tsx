import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ScrollText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { adminGetAuditLog } from "@/lib/admin.functions";

export function AdminAuditLogDashboard() {
  const fetchLog = useServerFn(adminGetAuditLog);
  const { data: log = [], isLoading } = useQuery({
    queryKey: ["admin-audit-log"],
    queryFn: () => fetchLog(),
    staleTime: 1000 * 30,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-primary" /> Audit log
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Every admin action — who did what, and when.
        </p>
      </div>

      {log.length === 0 ? (
        <DashboardEmptyState
          title="No actions yet"
          description="Admin actions will be recorded here automatically."
        />
      ) : (
        <div className="grid gap-2">
          {log.map((entry) => (
            <Card key={entry.id} className="rounded-lg border bg-card">
              <CardContent className="p-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className="text-[10px]">
                      {entry.action}
                    </Badge>
                    {entry.target_type && (
                      <span className="text-xs text-muted-foreground">
                        {entry.target_type}
                        {entry.target_id
                          ? `:${entry.target_id.slice(0, 8)}`
                          : ""}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {entry.actor_id
                      ? `by ${entry.actor_id.slice(0, 8)}`
                      : "system"}{" "}
                    · {new Date(entry.created_at).toLocaleString("en-GB")}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
