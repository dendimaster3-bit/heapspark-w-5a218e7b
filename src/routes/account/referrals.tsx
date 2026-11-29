import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import {
  Copy,
  Share2,
  Check,
  Gift,
  Coins,
  Wallet,
  Banknote,
  ArrowRight,
  Users,
} from "lucide-react";
import {
  fetchReferralDashboard,
  savePayoutAccountFn,
  requestPayoutFn,
  convertToCreditFn,
  setMyAutoCreditFlag,
  getMyCreditBalance,
  getMyCreditLedger,
} from "@/lib/referral.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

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

export const Route = createFileRoute("/account/referrals")({
  head: () => ({
    meta: [
      { title: "Referrals & Credit | Heapspark" },
      {
        name: "description",
        content: "Your referral code, rewards and Heapspark credit.",
      },
      { property: "og:title", content: "Referrals & Credit | Heapspark" },
      {
        property: "og:description",
        content: "Your referral code, rewards and Heapspark credit.",
      },
    ],
  }),
  component: AccountReferralsPage,
});

function AccountReferralsPage() {
  const fetchDash = useServerFn(fetchReferralDashboard);
  const saveAccount = useServerFn(savePayoutAccountFn);
  const requestPayout = useServerFn(requestPayoutFn);
  const convertCredit = useServerFn(convertToCreditFn);
  const setAutoCredit = useServerFn(setMyAutoCreditFlag);
  const getBalance = useServerFn(getMyCreditBalance);
  const getLedger = useServerFn(getMyCreditLedger);
  const qc = useQueryClient();

  const { data: dash } = useQuery({
    queryKey: ["referral-dashboard"],
    queryFn: () => fetchDash(),
  });

  const { data: creditBalance } = useQuery({
    queryKey: ["credit-balance"],
    queryFn: () => getBalance(),
  });

  const { data: creditLedger } = useQuery({
    queryKey: ["credit-ledger"],
    queryFn: () => getLedger(),
  });

  const [copied, setCopied] = useState(false);
  const [bankForm, setBankForm] = useState({
    account_holder_name: "",
    bank: "MCB",
    account_number: "",
    iban: "",
  });
  const [savingBank, setSavingBank] = useState(false);

  const code = dash?.code?.code;
  const link = code ? `https://heapspark.com/r/${code}` : "";

  function copyLink() {
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareWhatsApp() {
    if (!link) return;
    const msg = `Join me on Heapspark — Mauritius' local business directory. Use my link: ${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  }

  async function handleSaveBank() {
    setSavingBank(true);
    try {
      await saveAccount({ data: bankForm });
      await qc.invalidateQueries({ queryKey: ["referral-dashboard"] });
      toast.success("Bank details saved. Payouts are locked for 7 days.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSavingBank(false);
    }
  }

  async function handleRequestPayout() {
    try {
      await requestPayout();
      await qc.invalidateQueries({ queryKey: ["referral-dashboard"] });
      toast.success("Payout requested");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  async function handleConvertCredit() {
    try {
      await convertCredit();
      await qc.invalidateQueries({
        queryKey: ["referral-dashboard", "credit-balance", "credit-ledger"],
      });
      toast.success("Converted to Heapspark credit");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  async function handleAutoCredit(value: boolean) {
    try {
      await setAutoCredit({ data: { value } });
      await qc.invalidateQueries({ queryKey: ["referral-dashboard"] });
    } catch {
      toast.error("Failed");
    }
  }

  const maskedAccount = dash?.payoutAccount?.account_number
    ? `****${dash.payoutAccount.account_number.slice(-4)}`
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Referrals & Credit</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Earn rewards for businesses you refer to Heapspark.
        </p>
      </div>

      {/* Referral code */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="w-4 h-4" /> Your referral code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {code ? (
            <>
              <div className="flex items-center gap-3">
                <div className="rounded-lg border bg-muted px-4 py-2.5">
                  <span className="text-lg font-bold tracking-wide">
                    {code}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={copyLink}>
                    {copied ? (
                      <Check className="w-4 h-4 mr-1" />
                    ) : (
                      <Copy className="w-4 h-4 mr-1" />
                    )}
                    Copy link
                  </Button>
                  <Button size="sm" variant="outline" onClick={shareWhatsApp}>
                    <Share2 className="w-4 h-4 mr-1" /> WhatsApp
                  </Button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{link}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Generating your code…
            </p>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Link clicks"
          value={dash?.clicks ?? 0}
          icon={<Users className="w-4 h-4" />}
        />
        <StatCard label="Signed up" value={dash?.businessesSignedUp ?? 0} />
        <StatCard label="Active paying" value={dash?.activePaying ?? 0} />
        <StatCard
          label="Expected/month"
          value={`Rs ${dash?.expectedPerMonth ?? 0}`}
        />
      </div>

      {/* Earnings */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          label="Pending"
          value={`Rs ${dash?.pendingRs ?? 0}`}
          icon={<Wallet className="w-4 h-4" />}
        />
        <StatCard
          label="Available"
          value={`Rs ${dash?.availableRs ?? 0}`}
          icon={<Coins className="w-4 h-4" />}
        />
        <StatCard label="Paid out" value={`Rs ${dash?.paidOutRs ?? 0}`} />
      </div>

      {/* Credit balance */}
      <Card>
        <CardHeader>
          <CardTitle>Heapspark Credit</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Balance</span>
            <span className="text-2xl font-bold">Rs {creditBalance ?? 0}</span>
          </div>
          {(creditLedger ?? []).length > 0 && (
            <div className="border rounded-lg divide-y">
              {(creditLedger ?? []).slice(0, 10).map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium capitalize">
                      {e.source.replace(/_/g, " ")}
                    </p>
                    {e.note && (
                      <p className="text-xs text-muted-foreground">{e.note}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p
                      className={
                        e.amount_rs >= 0
                          ? "text-emerald-600"
                          : "text-destructive"
                      }
                    >
                      {e.amount_rs >= 0 ? "+" : ""}Rs {e.amount_rs}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(e.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payout account */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="w-4 h-4" /> Payout details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {dash?.payoutAccount && maskedAccount ? (
            <div className="rounded-lg border p-4 space-y-1 text-sm">
              <p>
                <span className="text-muted-foreground">Account holder:</span>{" "}
                {dash.payoutAccount.account_holder_name}
              </p>
              <p>
                <span className="text-muted-foreground">Bank:</span>{" "}
                {dash.payoutAccount.bank}
              </p>
              <p>
                <span className="text-muted-foreground">Account:</span>{" "}
                {maskedAccount}
              </p>
              {dash.payoutAccount.iban && (
                <p>
                  <span className="text-muted-foreground">IBAN:</span>{" "}
                  {dash.payoutAccount.iban}
                </p>
              )}
              <p className="text-xs text-muted-foreground pt-1">
                Editing bank details locks payouts for 7 days.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Account holder name</Label>
                  <Input
                    value={bankForm.account_holder_name}
                    onChange={(e) =>
                      setBankForm({
                        ...bankForm,
                        account_holder_name: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Bank</Label>
                  <Select
                    value={bankForm.bank}
                    onValueChange={(v) => setBankForm({ ...bankForm, bank: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BANKS.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Account number</Label>
                  <Input
                    value={bankForm.account_number}
                    onChange={(e) =>
                      setBankForm({
                        ...bankForm,
                        account_number: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>IBAN (optional)</Label>
                  <Input
                    value={bankForm.iban}
                    onChange={(e) =>
                      setBankForm({ ...bankForm, iban: e.target.value })
                    }
                  />
                </div>
              </div>
              <Button onClick={handleSaveBank} disabled={savingBank}>
                Save payout details
              </Button>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2 border-t">
            <Button
              variant="outline"
              onClick={handleRequestPayout}
              disabled={
                (dash?.availableRs ?? 0) <
                (dash?.settings?.referral_min_payout_rs ?? 500)
              }
            >
              <Banknote className="w-4 h-4 mr-1" /> Request bank transfer
            </Button>
            <Button
              variant="outline"
              onClick={handleConvertCredit}
              disabled={(dash?.availableRs ?? 0) <= 0}
            >
              <Coins className="w-4 h-4 mr-1" /> Use as Heapspark credit
            </Button>
          </div>

          {/* Auto-credit toggle */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div>
              <p className="text-sm font-medium">
                Pay my membership with my rewards
              </p>
              <p className="text-xs text-muted-foreground">
                Automatically move available rewards to credit for your next
                renewal.
              </p>
            </div>
            <Switch
              checked={dash?.autoCreditMembership ?? false}
              onCheckedChange={handleAutoCredit}
            />
          </div>
        </CardContent>
      </Card>

      {/* Referred businesses */}
      <Card>
        <CardHeader>
          <CardTitle>
            Businesses you referred ({(dash?.referrals ?? []).length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(dash?.referrals ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No referrals yet. Share your link to start earning.
            </p>
          ) : (
            <div className="space-y-2">
              {(dash?.referrals ?? []).map((r) => (
                <div
                  key={r.referral_id}
                  className="flex items-center justify-between border rounded-lg px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{r.business_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {new Date(r.date_joined).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {r.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Rs {r.total_earned_rs}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="py-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {icon}
          {label}
        </div>
        <p className="text-lg font-bold mt-1">{value}</p>
      </CardContent>
    </Card>
  );
}
