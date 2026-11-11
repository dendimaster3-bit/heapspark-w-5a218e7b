import { useState, useMemo, useId } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, Download } from "lucide-react";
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
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { adminGetPayments, adminMarkPaymentPaid } from "@/lib/admin.functions";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  paid: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  failed: "bg-red-500/10 text-red-600",
};

const PRODUCT_LABELS: Record<string, string> = {
  membership: "Membership",
  ad_booking: "Ad spot",
  service_website: "Smart website",
  audit: "Audit business",
  sale_listing: "For-sale listing",
  launch: "Launchpad",
};

export function AdminPaymentsDashboard() {
  const fetchPayments = useServerFn(adminGetPayments);
  const markPaidFn = useServerFn(adminMarkPaymentPaid);
  const queryClient = useQueryClient();
  const [productFilter, setProductFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const csvId = useId();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: () => fetchPayments(),
    staleTime: 1000 * 30,
  });

  const filtered = useMemo(() => {
    let list = payments;
    if (productFilter !== "all") {
      list = list.filter((p) => p.product_type === productFilter);
    }
    if (statusFilter !== "all") {
      list = list.filter((p) => p.status === statusFilter);
    }
    return list;
  }, [payments, productFilter, statusFilter]);

  const markPaidMutation = useMutation({
    mutationFn: (payment_id: string) => markPaidFn({ data: { payment_id } }),
    onSuccess: () => {
      toast.success("Marked as paid.");
      queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const exportCsv = () => {
    const headers = [
      "id",
      "product_type",
      "amount_rs",
      "status",
      "provider",
      "buyer_email",
      "created_at",
      "paid_at",
    ];
    const rows = filtered.map((p) =>
      [
        p.id,
        p.product_type,
        p.amount_rs,
        p.status,
        p.provider ?? "",
        p.buyer_email ?? "",
        p.created_at,
        p.paid_at ?? "",
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `heapspark-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Payments
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Every payment across products. Filter, mark manual payments, or
            export.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={exportCsv}
          id={csvId}
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={productFilter} onValueChange={setProductFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Product" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All products</SelectItem>
            {Object.keys(PRODUCT_LABELS).map((k) => (
              <SelectItem key={k} value={k}>
                {PRODUCT_LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <DashboardEmptyState
          title="No payments"
          description="Payments processed on Heapspark will appear here."
        />
      ) : (
        <div className="grid gap-3">
          {filtered.map((p) => (
            <Card key={p.id} className="rounded-lg border bg-card">
              <CardContent className="p-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">
                      {PRODUCT_LABELS[p.product_type] ?? p.product_type}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status] ?? "bg-muted text-muted-foreground"}`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    Rs {Number(p.amount_rs).toLocaleString()} ·{" "}
                    {p.buyer_email ?? p.user_id.slice(0, 8)} ·{" "}
                    {new Date(p.created_at).toLocaleDateString("en-GB")}
                  </p>
                </div>
                {p.status === "pending" && (
                  <Button
                    size="sm"
                    disabled={markPaidMutation.isPending}
                    onClick={() => markPaidMutation.mutate(p.id)}
                  >
                    Mark as paid
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
