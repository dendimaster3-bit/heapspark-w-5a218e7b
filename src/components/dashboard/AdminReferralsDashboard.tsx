import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  adminFetchPayoutQueue,
  adminMarkPayoutPaidFn,
  adminRejectPayoutFn,
  adminFetchAllReferrals,
  adminFetchStatusChanges,
  adminFetchReferrers,
  adminDisableCodeFn,
  adminEndReferralFn,
  type AdminPayoutRow,
  type AdminReferralRow,
  type AdminReferrerRow,
  type AdminStatusChangeRow,
} from "@/lib/referral.functions";
import {
  adminGetCredits,
  adminGetUserLedger,
  adminAddCreditFn,
  adminRemoveCreditFn,
  type AdminCreditUserRow,
  type CreditLedgerEntry,
} from "@/lib/credit.functions";

const TABS = [
  "Payouts queue",
  "Owed",
  "Status changes",
  "Referrals",
  "Referrers",
  "Credits",
] as const;
type Tab = (typeof TABS)[number];

export default function AdminReferralsDashboard() {
  const [tab, setTab] = useState<Tab>("Payouts queue");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Referrals</h1>
      <div className="flex gap-1 border-b overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Payouts queue" && <PayoutsQueueTab />}
      {tab === "Owed" && <OwedTab />}
      {tab === "Status changes" && <StatusChangesTab />}
      {tab === "Referrals" && <ReferralsTab />}
      {tab === "Referrers" && <ReferrersTab />}
      {tab === "Credits" && <CreditsTab />}
    </div>
  );
}

function PayoutsQueueTab() {
  const [rows, setRows] = useState<AdminPayoutRow[] | null>(null);
  const [markPaidId, setMarkPaidId] = useState<string | null>(null);
  const [bankRef, setBankRef] = useState("");
  const [transferDate, setTransferDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const markPaid = useServerFn(adminMarkPayoutPaidFn);
  const reject = useServerFn(adminRejectPayoutFn);

  if (rows === null) {
    void (async () => setRows(await adminFetchPayoutQueue()))();
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }
  if (rows.length === 0)
    return <p className="text-sm text-muted-foreground">No pending payouts.</p>;

  return (
    <div className="space-y-3">
      {rows.map((p) => {
        const bank = p.bank_snapshot as {
          account_holder_name?: string;
          bank?: string;
          account_number?: string;
          iban?: string;
        } | null;
        return (
          <div key={p.id} className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="font-bold text-lg">
                  Rs {Number(p.amount_rs).toFixed(0)}
                </span>
                {p.deductions_rs > 0 && (
                  <span className="text-muted-foreground text-sm ml-2">
                    (−{Number(p.deductions_rs).toFixed(0)} deductions)
                  </span>
                )}
              </div>
              <span className="text-sm text-muted-foreground">
                {p.referrer_name}
              </span>
            </div>
            <div className="text-sm text-muted-foreground grid grid-cols-2 gap-1 mb-3">
              <span>Holder: {bank?.account_holder_name ?? "—"}</span>
              <span>Bank: {bank?.bank ?? "—"}</span>
              <span>Account: {bank?.account_number ?? "—"}</span>
              <span>IBAN: {bank?.iban ?? "—"}</span>
              <span>
                Requested: {new Date(p.created_at).toLocaleDateString()}
              </span>
            </div>
            {markPaidId === p.id ? (
              <div className="flex gap-2 items-end">
                <div>
                  <Label className="text-xs">Bank reference</Label>
                  <Input
                    value={bankRef}
                    onChange={(e) => setBankRef(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs">Transfer date</Label>
                  <Input
                    type="date"
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                  />
                </div>
                <Button
                  size="sm"
                  onClick={async () => {
                    await markPaid({
                      data: {
                        payout_id: p.id,
                        bank_reference: bankRef,
                        transfer_date: transferDate,
                      },
                    });
                    toast.success("Marked as paid");
                    setRows(await adminFetchPayoutQueue());
                    setMarkPaidId(null);
                  }}
                >
                  Confirm
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setMarkPaidId(null)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setMarkPaidId(p.id)}>
                  Mark as paid
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await reject({
                      data: { payout_id: p.id, reason: "Rejected by admin" },
                    });
                    toast.success("Rejected");
                    setRows(await adminFetchPayoutQueue());
                  }}
                >
                  Reject
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function OwedTab() {
  const [data, setData] = useState<[string, AdminOwedEntryLite][] | null>(null);
  if (data === null) {
    void (async () => {
      const summary = await adminFetchOwedSummary();
      setData(Array.from(summary.entries()));
    })();
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }
  const totalPending = data.reduce((s, [, e]) => s + e.pending, 0);
  const totalAvailable = data.reduce((s, [, e]) => s + e.available, 0);
  const totalDeductions = data.reduce((s, [, e]) => s + e.deductions, 0);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border bg-card p-4">
          <div className="text-xs text-muted-foreground">Pending</div>
          <div className="text-xl font-bold">Rs {totalPending.toFixed(0)}</div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="text-xs text-muted-foreground">Available</div>
          <div className="text-xl font-bold">
            Rs {totalAvailable.toFixed(0)}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="text-xs text-muted-foreground">Deductions</div>
          <div className="text-xl font-bold">
            Rs {totalDeductions.toFixed(0)}
          </div>
        </div>
      </div>
      <div className="rounded-xl border bg-card p-4">
        <div className="text-lg font-bold mb-2">
          Grand total owed today: Rs{" "}
          {(totalPending + totalAvailable).toFixed(0)}
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b">
              <th className="py-2">Referrer</th>
              <th className="py-2">Pending</th>
              <th className="py-2">Available</th>
              <th className="py-2">Deductions</th>
            </tr>
          </thead>
          <tbody>
            {data.map(([uid, e]) => (
              <tr key={uid} className="border-b last:border-0">
                <td className="py-2">{uid.slice(0, 8)}</td>
                <td className="py-2">Rs {e.pending.toFixed(0)}</td>
                <td className="py-2">Rs {e.available.toFixed(0)}</td>
                <td className="py-2">Rs {e.deductions.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type AdminOwedEntryLite = {
  pending: number;
  available: number;
  deductions: number;
};

import {
  adminFetchOwedSummary,
  type AdminOwedEntry,
} from "@/lib/referral.functions";

function StatusChangesTab() {
  const [rows, setRows] = useState<AdminStatusChangeRow[] | null>(null);
  if (rows === null) {
    void (async () => setRows(await adminFetchStatusChanges()))();
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }
  if (rows.length === 0)
    return (
      <p className="text-sm text-muted-foreground">No status changes yet.</p>
    );
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div
          key={r.id}
          className="rounded-lg border bg-card p-3 text-sm flex justify-between"
        >
          <span>
            {r.referral_code} · {r.status}
            {r.end_reason ? ` (${r.end_reason})` : ""}
          </span>
          <span className="text-muted-foreground">
            {r.ended_at
              ? new Date(r.ended_at).toLocaleDateString()
              : new Date(r.created_at).toLocaleDateString()}
          </span>
        </div>
      ))}
    </div>
  );
}

function ReferralsTab() {
  const [rows, setRows] = useState<AdminReferralRow[] | null>(null);
  const [endId, setEndId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const endReferral = useServerFn(adminEndReferralFn);
  if (rows === null) {
    void (async () => setRows(await adminFetchAllReferrals()))();
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }
  if (rows.length === 0)
    return <p className="text-sm text-muted-foreground">No referrals yet.</p>;
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.id} className="rounded-lg border bg-card p-3 text-sm">
          <div className="flex justify-between mb-1">
            <span className="font-medium">Code: {r.referral_code}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${r.status === "active" ? "bg-emerald-100 text-emerald-700" : r.status === "ended" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}
            >
              {r.status}
            </span>
          </div>
          <div className="text-muted-foreground text-xs">
            Plan: {r.plan ?? "—"} · Joined:{" "}
            {new Date(r.created_at).toLocaleDateString()} · Earned: Rs{" "}
            {Number(r.total_earned_rs ?? 0).toFixed(0)}
          </div>
          {endId === r.id ? (
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <Button
                size="sm"
                onClick={async () => {
                  await endReferral({ data: { referral_id: r.id, reason } });
                  toast.success("Ended");
                  setRows(await adminFetchAllReferrals());
                  setEndId(null);
                }}
              >
                End
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEndId(null)}>
                Cancel
              </Button>
            </div>
          ) : (
            r.status !== "ended" && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => setEndId(r.id)}
              >
                End referral
              </Button>
            )
          )}
        </div>
      ))}
    </div>
  );
}

function ReferrersTab() {
  const [rows, setRows] = useState<AdminReferrerRow[] | null>(null);
  const disableCode = useServerFn(adminDisableCodeFn);
  if (rows === null) {
    void (async () => setRows(await adminFetchReferrers()))();
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }
  if (rows.length === 0)
    return <p className="text-sm text-muted-foreground">No referrers yet.</p>;
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div
          key={r.code}
          className="rounded-lg border bg-card p-3 text-sm flex justify-between items-center"
        >
          <div>
            <span className="font-medium">{r.code}</span>
            <span className="text-muted-foreground ml-2">
              {r.full_name ?? "—"}
            </span>
            <span className="text-muted-foreground ml-2">
              {r.clicks} clicks
            </span>
            {r.disabled && (
              <span className="ml-2 text-red-600 text-xs">disabled</span>
            )}
          </div>
          {!r.disabled && (
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await disableCode({ data: { code: r.code } });
                toast.success("Code disabled");
                setRows(await adminFetchReferrers());
              }}
            >
              Disable
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}

function CreditsTab() {
  const [balances, setBalances] = useState<AdminCreditUserRow[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [ledger, setLedger] = useState<CreditLedgerEntry[] | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const addCredit = useServerFn(adminAddCreditFn);
  const removeCredit = useServerFn(adminRemoveCreditFn);

  if (balances === null) {
    void (async () => {
      const res = await adminGetCredits();
      setBalances(res.balances);
      setTotal(res.total);
    })();
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <div className="text-xs text-muted-foreground">
          Total credit outstanding
        </div>
        <div className="text-2xl font-bold">Rs {(total ?? 0).toFixed(0)}</div>
      </div>
      {balances.length === 0 ? (
        <p className="text-sm text-muted-foreground">No credit balances yet.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b">
              <th className="py-2">User</th>
              <th className="py-2">Name</th>
              <th className="py-2 text-right">Balance</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {balances.map((b) => (
              <tr key={b.user_id} className="border-b last:border-0">
                <td className="py-2 font-mono text-xs">
                  {b.user_id.slice(0, 8)}
                </td>
                <td className="py-2">{b.full_name ?? "—"}</td>
                <td className="py-2 text-right font-medium">
                  Rs {b.balance.toFixed(0)}
                </td>
                <td className="py-2 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      setSelectedUser(b.user_id);
                      setLedger(
                        await adminGetUserLedger({
                          data: { user_id: b.user_id },
                        }),
                      );
                    }}
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {selectedUser && (
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Credit ledger</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </Button>
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs">Amount (Rs)</Label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Label className="text-xs">Reason</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <Button
              size="sm"
              onClick={async () => {
                const amt = Number(amount);
                if (!amt || !reason) return;
                await addCredit({
                  data: { user_id: selectedUser, amount: amt, reason },
                });
                toast.success("Credit added");
                setLedger(
                  await adminGetUserLedger({ data: { user_id: selectedUser } }),
                );
                const res = await adminGetCredits();
                setBalances(res.balances);
                setTotal(res.total);
              }}
            >
              Add
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                const amt = Number(amount);
                if (!amt || !reason) return;
                await removeCredit({
                  data: { user_id: selectedUser, amount: amt, reason },
                });
                toast.success("Credit removed");
                setLedger(
                  await adminGetUserLedger({ data: { user_id: selectedUser } }),
                );
                const res = await adminGetCredits();
                setBalances(res.balances);
                setTotal(res.total);
              }}
            >
              Remove
            </Button>
          </div>
          {ledger && ledger.length > 0 && (
            <div className="space-y-2">
              {ledger.map((e) => (
                <div
                  key={e.id}
                  className="flex justify-between text-sm border-b last:border-0 pb-1 last:pb-0"
                >
                  <span className="text-muted-foreground text-xs">
                    {e.source.replace(/_/g, " ")} ·{" "}
                    {new Date(e.created_at).toLocaleDateString()}
                  </span>
                  <span
                    className={
                      e.amount_rs > 0 ? "text-emerald-600" : "text-destructive"
                    }
                  >
                    {e.amount_rs > 0 ? "+" : ""}Rs {e.amount_rs.toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
