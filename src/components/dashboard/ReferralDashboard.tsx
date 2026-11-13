import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Copy,
  Share2,
  Check,
  Gift,
  Users,
  TrendingUp,
  Wallet,
  Banknote,
  ArrowRight,
  Coins,
  Receipt,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  fetchReferralDashboard,
  savePayoutAccountFn,
  requestPayoutFn,
  convertToCreditFn,
  setMyAutoCreditFlag,
} from "@/lib/referral.functions";
import type { ReferralDashboardData } from "@/lib/referral.functions";

const BANKS = [
  "MCB",
  "SBM",
  "ABSA",
  "AfrAsia",
  "Bank One",
  "MauBank",
  "Standard Chartered",
  "HSBC",
  "BCP",
  "Other",
];

function downloadReceipt(details: {
  receiptId: string;
  date: string;
  amount: number;
  code: string;
  name: string | null;
}) {
  if (typeof window === "undefined") return;
  const dateStr = new Date(details.date).toLocaleString();
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Receipt ${details.receiptId}</title>
<style>
  body{font-family:Arial,sans-serif;max-width:600px;margin:40px auto;padding:20px;color:#1a1a1a}
  .head{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #fc6602;padding-bottom:16px;margin-bottom:24px}
  .logo{font-size:24px;font-weight:800;color:#fc6602}
  .receipt-id{font-size:13px;color:#666}
  .row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee}
  .row span:first-child{color:#666}
  .total{font-size:28px;font-weight:800;color:#1a1a1a;text-align:right;margin-top:24px}
  .note{margin-top:32px;padding:16px;background:#f8f9fa;border-radius:8px;font-size:13px;color:#666;line-height:1.5}
  .th{font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:8px}
</style></head>
<body>
  <div class="head">
    <div class="logo">Heapspark</div>
    <div class="receipt-id">Receipt ${details.receiptId}</div>
  </div>
  <div class="th">Credit Conversion Receipt</div>
  <div class="row"><span>Date</span><span>${dateStr}</span></div>
  <div class="row"><span>Account</span><span>${details.name ?? "Member"} (${details.code})</span></div>
  <div class="row"><span>Type</span><span>Referral earnings &rarr; Heapspark credit</span></div>
  <div class="row"><span>Status</span><span>Completed</span></div>
  <div class="total">+Rs ${details.amount.toFixed(2)}</div>
  <div class="note">This receipt confirms that Rs ${details.amount.toFixed(2)} of referral earnings has been converted to Heapspark account credit. Credit is applied automatically at your next checkout. For questions, contact support@heapspark.com.</div>
  <script>window.onload=function(){window.print()}</script>
</body></html>`;
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const w = window.open(url, "_blank");
  if (!w) {
    // Fallback: trigger download
    const a = document.createElement("a");
    a.href = url;
    a.download = `heapspark-receipt-${details.receiptId}.html`;
    a.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <div className="text-xl font-bold">{value}</div>
      {sub && (
        <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>
      )}
    </div>
  );
}

function maskAccount(num: string | null): string {
  if (!num) return "—";
  if (num.length <= 4) return num;
  return `****${num.slice(-4)}`;
}

export function ReferralDashboard({
  initialData,
}: {
  initialData: ReferralDashboardData;
}) {
  const [data, setData] = useState<ReferralDashboardData>(initialData);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountForm, setAccountForm] = useState({
    account_holder_name: data.payoutAccount?.account_holder_name ?? "",
    bank: data.payoutAccount?.bank ?? "MCB",
    account_number: data.payoutAccount?.account_number ?? "",
    iban: data.payoutAccount?.iban ?? "",
  });

  const savePayout = useServerFn(savePayoutAccountFn);
  const requestPayout = useServerFn(requestPayoutFn);
  const convertCredit = useServerFn(convertToCreditFn);
  const setAutoCredit = useServerFn(setMyAutoCreditFlag);

  const siteOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://heapspark.com";
  const referralLink = data.code ? `${siteOrigin}/r/${data.code.code}` : "";

  const copyCode = async () => {
    if (!data.code) return;
    try {
      await navigator.clipboard.writeText(data.code.code);
      setCopiedCode(true);
      toast.success("Code copied!");
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error("Couldn't copy");
    }
  };

  const copyLink = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopiedLink(true);
      toast.success("Link copied!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Couldn't copy");
    }
  };

  const shareWhatsApp = () => {
    if (!data.code) return;
    const msg = `Join Heapspark — Mauritius' local business directory. Use my referral code ${data.code.code} when you list your business: ${referralLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const updated = await savePayout({ data: accountForm });
      setData({ ...data, payoutAccount: updated });
      toast.success(
        "Payout details saved. Payouts blocked for 7 days for security.",
      );
    } catch {
      toast.error("Failed to save payout details");
    } finally {
      setSavingAccount(false);
    }
  };

  const handleRequestPayout = async () => {
    try {
      const res = await requestPayout();
      if (res.ok) {
        toast.success("Payout requested!");
        const fresh = await fetchReferralDashboard();
        setData(fresh);
      } else {
        toast.error(res.reason ?? "Cannot request payout");
      }
    } catch {
      toast.error("Failed to request payout");
    }
  };

  const handleConvertCredit = async () => {
    try {
      const res = await convertCredit();
      if (res.ok) {
        toast.success(`Rs ${res.amount} moved to Heapspark credit`);
        // Auto-download receipt
        if (res.receiptId && res.receiptDate && data.code) {
          downloadReceipt({
            receiptId: res.receiptId,
            date: res.receiptDate,
            amount: res.amount!,
            code: data.code.code,
            name: data.code.full_name,
          });
        }
        const fresh = await fetchReferralDashboard();
        setData(fresh);
      } else {
        toast.error(res.reason ?? "Cannot convert");
      }
    } catch {
      toast.error("Failed to convert");
    }
  };

  const blocked =
    data.payoutAccount?.blocked_until &&
    new Date(data.payoutAccount.blocked_until) > new Date();

  return (
    <div className="space-y-6">
      {/* Code + share */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="font-bold mb-3 flex items-center gap-2">
          <Gift className="w-4 h-4 text-primary" /> Your referral code
        </h3>
        {data.code ? (
          <div>
            <div className="flex items-center justify-between gap-3 border-2 border-dashed border-primary/40 rounded-xl bg-primary/5 px-4 py-3 mb-3">
              <code className="text-2xl font-extrabold tracking-widest text-primary">
                {data.code.code}
              </code>
              <Button size="sm" variant="outline" onClick={copyCode}>
                {copiedCode ? (
                  <Check className="h-4 w-4 mr-1" />
                ) : (
                  <Copy className="h-4 w-4 mr-1" />
                )}
                {copiedCode ? "Copied" : "Copy"}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 border rounded-lg px-3 py-2 flex-1 min-w-[200px]">
                <span className="text-sm text-muted-foreground truncate">
                  {referralLink}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={copyLink}
                  className="ml-auto shrink-0"
                >
                  {copiedLink ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <Button
                variant="outline"
                onClick={shareWhatsApp}
                className="shrink-0"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 mr-1.5 fill-emerald-600"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.13c-.24.68-1.42 1.31-1.96 1.36-.5.05-1.14.07-1.84-.11-.42-.13-.97-.31-1.67-.61-2.94-1.27-4.86-4.23-5-4.43-.14-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.58-.37.78-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.82 2.04.89 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.35.07.13.07.74-.17 1.42z" />
                </svg>
                WhatsApp share
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">
            No referral code found yet. Visit{" "}
            <a
              href="/referral-program"
              className="text-primary underline font-medium"
            >
              /referral-program
            </a>{" "}
            to generate your code.
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={Users}
          label="Link clicks"
          value={String(data.clicks)}
        />
        <StatCard
          icon={Users}
          label="Signed up"
          value={String(data.businessesSignedUp)}
        />
        <StatCard
          icon={TrendingUp}
          label="Active paying"
          value={String(data.activePaying)}
        />
        <StatCard
          icon={TrendingUp}
          label="Expected / month"
          value={`Rs ${data.expectedPerMonth.toFixed(0)}`}
        />
        <StatCard
          icon={Wallet}
          label="Pending"
          value={`Rs ${data.pendingRs.toFixed(0)}`}
        />
        <StatCard
          icon={Banknote}
          label="Available"
          value={`Rs ${data.availableRs.toFixed(0)}`}
        />
        <StatCard
          icon={Banknote}
          label="Paid out"
          value={`Rs ${data.paidOutRs.toFixed(0)}`}
        />
        <StatCard
          icon={Wallet}
          label="Heapspark credit"
          value={`Rs ${data.credits.toFixed(0)}`}
        />
      </div>

      {data.monthlyMembershipRs != null && data.monthlyMembershipRs > 0 && (
        <div className="rounded-xl border bg-card p-5 flex items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-bold flex items-center gap-2">
              <Coins className="w-4 h-4 text-primary" /> Pay my membership with
              my rewards
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Your rewards cover Rs{" "}
              {Math.min(
                data.expectedPerMonth,
                data.monthlyMembershipRs,
              ).toFixed(0)}{" "}
              of your Rs {data.monthlyMembershipRs.toFixed(0)} monthly
              membership.{" "}
              {data.expectedPerMonth >= data.monthlyMembershipRs && (
                <span className="font-medium text-emerald-600">
                  Your membership is free this month.
                </span>
              )}
            </p>
          </div>
          <Switch
            checked={data.autoCreditMembership}
            onCheckedChange={async (v) => {
              try {
                await setAutoCredit({ data: { value: v } });
                setData({ ...data, autoCreditMembership: v });
                toast.success(
                  v ? "Auto-credit enabled" : "Auto-credit disabled",
                );
              } catch {
                toast.error("Failed to toggle");
              }
            }}
          />
        </div>
      )}

      {data.credits > 0 && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-primary" /> Heapspark credit balance
          </h3>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">
              Rs {data.credits.toFixed(0)} — applied at checkout, not cash.
            </span>
          </div>
          {data.creditLedger.length > 0 && (
            <div className="space-y-2">
              {data.creditLedger.slice(0, 8).map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between text-sm border-b last:border-0 pb-2 last:pb-0"
                >
                  <span className="text-xs text-muted-foreground">
                    {e.source.replace(/_/g, " ")} ·{" "}
                    {new Date(e.created_at).toLocaleDateString()}
                  </span>
                  <span
                    className={`font-medium ${e.amount_rs > 0 ? "text-emerald-600" : "text-destructive"}`}
                  >
                    {e.amount_rs > 0 ? "+" : ""}Rs {e.amount_rs.toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Referred businesses */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="font-bold mb-3">Referred businesses</h3>
        {data.referrals.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No referrals yet. Share your code to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b">
                  <th className="py-2 pr-4">Business</th>
                  <th className="py-2 pr-4">Joined</th>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Last payment</th>
                  <th className="py-2 pr-4 text-right">Earned</th>
                </tr>
              </thead>
              <tbody>
                {data.referrals.map((r) => (
                  <tr key={r.referral_id} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium">{r.business_name}</td>
                    <td className="py-2 pr-4 text-muted-foreground">
                      {new Date(r.date_joined).toLocaleDateString()}
                    </td>
                    <td className="py-2 pr-4 capitalize">{r.plan ?? "—"}</td>
                    <td className="py-2 pr-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                          r.status === "active"
                            ? "bg-emerald-100 text-emerald-700"
                            : r.status === "overdue"
                              ? "bg-amber-100 text-amber-700"
                              : r.status === "ended"
                                ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {r.status === "ended" && r.end_reason
                          ? `${r.status} (${r.end_reason})`
                          : r.status}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-muted-foreground">
                      {r.last_payment_at
                        ? new Date(r.last_payment_at).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-2 pr-4 text-right font-medium">
                      Rs {r.total_earned_rs.toFixed(0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Rewards history */}
      {data.earnings.length > 0 && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="font-bold mb-3">Rewards history</h3>
          <div className="space-y-2">
            {data.earnings.map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between text-sm border-b last:border-0 pb-2 last:pb-0"
              >
                <div>
                  <span className="font-medium">{e.business_name}</span>
                  <span className="text-muted-foreground ml-2">
                    {e.period_label}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      e.status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : e.status === "available"
                          ? "bg-emerald-100 text-emerald-700"
                          : e.status === "paid"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {e.status}
                  </span>
                  <span className="font-medium">
                    Rs {e.amount_rs.toFixed(0)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payout account + actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card p-5">
          <h3 className="font-bold mb-3">Payout details</h3>
          {data.payoutAccount && (
            <div className="text-sm text-muted-foreground mb-3">
              Current: {data.payoutAccount.bank} ·{" "}
              {maskAccount(data.payoutAccount.account_number)}
              {blocked && (
                <span className="block text-amber-600 text-xs mt-1">
                  Changes blocked until{" "}
                  {new Date(
                    data.payoutAccount.blocked_until!,
                  ).toLocaleDateString()}
                </span>
              )}
            </div>
          )}
          <form onSubmit={handleSaveAccount} className="space-y-3">
            <div>
              <Label className="text-xs">Account holder name</Label>
              <Input
                value={accountForm.account_holder_name}
                onChange={(e) =>
                  setAccountForm({
                    ...accountForm,
                    account_holder_name: e.target.value,
                  })
                }
                required
              />
            </div>
            <div>
              <Label className="text-xs">Bank</Label>
              <select
                className="w-full h-9 rounded-md border bg-background px-3 text-sm"
                value={accountForm.bank}
                onChange={(e) =>
                  setAccountForm({ ...accountForm, bank: e.target.value })
                }
              >
                {BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Account number</Label>
              <Input
                value={accountForm.account_number}
                onChange={(e) =>
                  setAccountForm({
                    ...accountForm,
                    account_number: e.target.value,
                  })
                }
                required
              />
            </div>
            <div>
              <Label className="text-xs">IBAN (optional)</Label>
              <Input
                value={accountForm.iban}
                onChange={(e) =>
                  setAccountForm({ ...accountForm, iban: e.target.value })
                }
              />
            </div>
            <Button type="submit" size="sm" disabled={savingAccount}>
              {savingAccount ? "Saving..." : "Save details"}
            </Button>
          </form>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h3 className="font-bold mb-3">Withdraw</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Available balance</span>
              <span className="font-bold text-lg">
                Rs {data.availableRs.toFixed(0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Minimum payout</span>
              <span>Rs {data.settings.referral_min_payout_rs}</span>
            </div>
            <Button
              onClick={handleRequestPayout}
              disabled={
                data.availableRs < data.settings.referral_min_payout_rs ||
                !!blocked
              }
              className="w-full"
            >
              <Banknote className="w-4 h-4 mr-2" /> Request bank transfer
            </Button>
            <Button
              onClick={handleConvertCredit}
              disabled={data.availableRs <= 0}
              variant="outline"
              className="w-full"
            >
              <Wallet className="w-4 h-4 mr-2" /> Use as Heapspark credit
            </Button>
            {blocked && (
              <p className="text-xs text-amber-600">
                Payouts blocked for 7 days after account change.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Payouts history */}
      {data.payouts.length > 0 && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="font-bold mb-3">Payouts history</h3>
          <div className="space-y-2">
            {data.payouts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-sm border-b last:border-0 pb-2 last:pb-0"
              >
                <div>
                  <span className="font-medium">
                    Rs {Number(p.amount_rs).toFixed(0)}
                  </span>
                  {p.deductions_rs > 0 && (
                    <span className="text-muted-foreground ml-2 text-xs">
                      (−{Number(p.deductions_rs).toFixed(0)} deductions)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      p.status === "paid"
                        ? "bg-emerald-100 text-emerald-700"
                        : p.status === "requested"
                          ? "bg-amber-100 text-amber-700"
                          : p.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {p.status}
                  </span>
                  {p.bank_reference && (
                    <span className="text-muted-foreground text-xs">
                      {p.bank_reference}
                    </span>
                  )}
                  <span className="text-muted-foreground text-xs">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
