import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Layers } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  adminGetBusinessesByPlan,
  adminChangePlan,
  adminSetFounding,
  adminAddCredits,
} from "@/lib/admin.functions";
import { toast } from "sonner";

const PLANS = ["free", "basic", "pro", "premium"];

export function AdminPlansDashboard() {
  const fetchByPlan = useServerFn(adminGetBusinessesByPlan);
  const changePlanFn = useServerFn(adminChangePlan);
  const foundingFn = useServerFn(adminSetFounding);
  const creditsFn = useServerFn(adminAddCredits);
  const queryClient = useQueryClient();
  const [planFilter, setPlanFilter] = useState("all");

  const { data: list = [], isLoading } = useQuery({
    queryKey: ["admin-businesses-by-plan"],
    queryFn: () => fetchByPlan(),
    staleTime: 1000 * 30,
  });

  const filtered = useMemo(
    () =>
      planFilter === "all" ? list : list.filter((b) => b.plan === planFilter),
    [list, planFilter],
  );

  const changePlanMutation = useMutation({
    mutationFn: (p: { business_id: string; plan: string }) =>
      changePlanFn({ data: p }),
    onSuccess: () => {
      toast.success("Plan changed.");
      queryClient.invalidateQueries({ queryKey: ["admin-businesses-by-plan"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const foundingMutation = useMutation({
    mutationFn: (p: { business_id: string; is_founding: boolean }) =>
      foundingFn({ data: p }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-businesses-by-plan"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" /> Plans
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          List businesses by plan, change plans, grant Founding status and add
          credits.
        </p>
      </div>

      <Select value={planFilter} onValueChange={setPlanFilter}>
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All plans</SelectItem>
          {PLANS.map((p) => (
            <SelectItem key={p} value={p} className="capitalize">
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <DashboardEmptyState
          title="No memberships"
          description="Businesses with active memberships will appear here."
        />
      ) : (
        <div className="grid gap-3">
          {filtered.map((b) => (
            <Card key={b.business_id} className="rounded-lg border bg-card">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold truncate">
                        {b.business_name}
                      </span>
                      <Badge
                        variant="secondary"
                        className="text-[10px] capitalize"
                      >
                        {b.plan}
                      </Badge>
                      {b.is_founding && (
                        <Badge variant="outline" className="text-[10px]">
                          Founding
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 capitalize">
                      {b.billing_cycle ?? "—"} · {b.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Select
                      value={b.plan}
                      onValueChange={(v) =>
                        changePlanMutation.mutate({
                          business_id: b.business_id,
                          plan: v,
                        })
                      }
                    >
                      <SelectTrigger className="w-28 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PLANS.map((p) => (
                          <SelectItem key={p} value={p} className="capitalize">
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant={b.is_founding ? "outline" : "default"}
                      size="sm"
                      disabled={foundingMutation.isPending}
                      onClick={() =>
                        foundingMutation.mutate({
                          business_id: b.business_id,
                          is_founding: !b.is_founding,
                        })
                      }
                    >
                      {b.is_founding ? "Remove founding" : "Grant founding"}
                    </Button>
                  </div>
                </div>
                <CreditButtons
                  businessId={b.business_id}
                  creditsFn={creditsFn}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CreditButtons({
  businessId,
  creditsFn,
}: {
  businessId: string;
  creditsFn: ReturnType<typeof useServerFn>;
}) {
  const queryClient = useQueryClient();
  const grant = useMutation({
    mutationFn: (p: {
      business_id: string;
      kind: "launch" | "audit";
      amount: number;
    }) => creditsFn({ data: p }),
    onSuccess: () => {
      toast.success("Credits added.");
      queryClient.invalidateQueries({ queryKey: ["admin-businesses-by-plan"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="flex items-center gap-2 border-t pt-3">
      <span className="text-xs text-muted-foreground">Add credit:</span>
      <Button
        variant="outline"
        size="sm"
        disabled={grant.isPending}
        onClick={() =>
          grant.mutate({ business_id: businessId, kind: "launch", amount: 1 })
        }
      >
        +1 Launch
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={grant.isPending}
        onClick={() =>
          grant.mutate({ business_id: businessId, kind: "audit", amount: 1 })
        }
      >
        +1 Audit
      </Button>
    </div>
  );
}
