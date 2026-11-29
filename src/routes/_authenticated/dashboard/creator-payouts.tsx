import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getCreatorPayoutsToSettle,
  markCreatorPayoutPaid,
} from "@/lib/creator-payouts.functions";

export const Route = createFileRoute(
  "/_authenticated/dashboard/creator-payouts",
)({
  head: () => ({
    meta: [
      { title: "Creator Payouts to Settle | Heapspark Admin" },
      { name: "description", content: "Settle unpaid creator balances." },
    ],
  }),
  component: CreatorPayoutsPage,
});

function CreatorPayoutsPage() {
  const fetchPayouts = useServerFn(getCreatorPayoutsToSettle);
  const markPaid = useServerFn(markCreatorPayoutPaid);
  const queryClient = useQueryClient();

  const { data: payouts, isLoading } = useQuery({
    queryKey: ["creator-payouts"],
    queryFn: () => fetchPayouts(),
    staleTime: 1000 * 30,
  });

  const mutation = useMutation({
    mutationFn: (userId: string) => {
      const p = (payouts ?? []).find((x) => x.user_id === userId);
      return markPaid({
        data: { user_id: userId, amount_rs: p?.available_rs ?? 0 },
      });
    },
    onSuccess: () => {
      toast.success("Payout marked as paid.");
      queryClient.invalidateQueries({ queryKey: ["creator-payouts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const list = payouts ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Creator Payouts to Settle</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Creators with unpaid balances. Review and mark paid before archiving
          the creator program.
        </p>
      </div>

      {list.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No creators with unpaid balances. You are clear to proceed.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {list.map((p) => (
            <Card key={p.profile_id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{p.display_name}</span>
                  <div className="flex gap-2">
                    <Badge variant="secondary">Pending Rs {p.pending_rs}</Badge>
                    <Badge className="bg-primary/10 text-primary border-primary/30">
                      Available Rs {p.available_rs}
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {p.email && (
                  <p className="text-muted-foreground">Email: {p.email}</p>
                )}
                {p.bank_holder && (
                  <div className="rounded-lg border p-3 bg-muted/30 space-y-1">
                    <p>
                      <strong>Account holder:</strong> {p.bank_holder}
                    </p>
                    <p>
                      <strong>Bank:</strong> {p.bank_name}
                    </p>
                    <p>
                      <strong>Account number:</strong> {p.account_number}
                    </p>
                    {p.iban && (
                      <p>
                        <strong>IBAN:</strong> {p.iban}
                      </p>
                    )}
                  </div>
                )}
                <Button
                  onClick={() => mutation.mutate(p.user_id)}
                  disabled={mutation.isPending || p.available_rs === 0}
                  className="mt-2"
                >
                  {mutation.isPending
                    ? "Processing…"
                    : `Mark Rs ${p.available_rs} as paid`}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
