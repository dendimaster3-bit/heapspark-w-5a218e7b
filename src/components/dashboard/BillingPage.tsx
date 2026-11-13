/**
 * Business Billing dashboard page.
 * Shows current plan, billing cycle, next renewal, upgrade/downgrade,
 * invoices, credit balance, and remaining Launchpad/Audit credits.
 * Reads prices from settings; plan features from plan_features.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { CreditCard, Rocket, ShieldCheck, Check, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { getMyBusinesses } from "@/lib/directory.functions";
import { getBilling } from "@/lib/phase2c.functions";
import { getPlanFeatures } from "@/lib/features.functions";
import { getMyCreditBalance } from "@/lib/credit.functions";
import { useSearchParams } from "@/lib/router-compat";
import { useState } from "react";

const PLAN_LABEL: Record<string, string> = {
  free: "Free",
  spark: "Spark",
  blaze: "Blaze",
};

const PLAN_ORDER = ["free", "spark", "blaze"];

export function BillingPage() {
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const fetchBilling = useServerFn(getBilling);
  const fetchFeatures = useServerFn(getPlanFeatures);
  const fetchCredit = useServerFn(getMyCreditBalance);
  const [searchParams] = useSearchParams();
  const highlightPlan = searchParams.get("upgrade") ?? undefined;

  const { data: businesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchBusinesses(),
    staleTime: 1000 * 30,
  });

  const [selectedBizId, setSelectedBizId] = useState<string | null>(
    businesses?.[0]?.id ?? null,
  );

  const activeBizId = selectedBizId ?? businesses?.[0]?.id ?? null;

  const { data: billing, isLoading: billingLoading } = useQuery({
    queryKey: ["billing", activeBizId],
    queryFn: () => fetchBilling({ data: { business_id: activeBizId! } }),
    enabled: !!activeBizId,
    staleTime: 1000 * 30,
  });

  const { data: features } = useQuery({
    queryKey: ["plan-features"],
    queryFn: () => fetchFeatures(),
    staleTime: 1000 * 60 * 10,
  });

  const { data: creditBalance } = useQuery({
    queryKey: ["my-credit-balance"],
    queryFn: () => fetchCredit(),
    staleTime: 1000 * 30,
  });

  if (!businesses || businesses.length === 0) {
    return (
      <DashboardEmptyState
        title="Billing"
        description="You don't have any businesses yet. List your business to manage billing."
        ctaLabel="List Your Business"
        ctaTo="/for-businesses"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="text-muted-foreground text-sm">
          Manage your membership plan, invoices and credits.
        </p>
      </div>

      {/* Business selector */}
      {businesses.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {businesses.map((b) => (
            <Button
              key={b.id}
              size="sm"
              variant={activeBizId === b.id ? "default" : "outline"}
              onClick={() => setSelectedBizId(b.id)}
            >
              {b.name}
            </Button>
          ))}
        </div>
      )}

      {billingLoading && !billing && (
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      )}

      {billing && (
        <>
          {/* Current plan card */}
          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold">Current Plan</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {PLAN_LABEL[billing.membership.plan] ??
                      billing.membership.plan}
                  </Badge>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Billing cycle</p>
                  <p className="font-medium capitalize">
                    {billing.membership.billing_cycle ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Next renewal</p>
                  <p className="font-medium">
                    {billing.membership.expires_at
                      ? new Date(
                          billing.membership.expires_at,
                        ).toLocaleDateString()
                      : "—"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Credits */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center gap-3">
                <Rocket className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Launchpad credits
                  </p>
                  <p className="text-2xl font-bold">{billing.credits.launch}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Audit credits</p>
                  <p className="text-2xl font-bold">{billing.credits.audit}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Heapspark credit balance */}
          {creditBalance != null && creditBalance > 0 && (
            <Card>
              <CardContent className="p-5 flex items-center gap-3">
                <Wallet className="w-8 h-8 text-primary" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    Heapspark credit
                  </p>
                  <p className="text-2xl font-bold">
                    Rs {creditBalance.toFixed(0)}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground text-right">
                  Applied automatically at checkout.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Credit history ledger */}
          {billing.ledger && billing.ledger.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h2 className="font-semibold mb-3">Credit history</h2>
                <div className="space-y-2">
                  {billing.ledger.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between text-sm border-b last:border-0 pb-2 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                            row.kind === "launch"
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {row.kind === "launch" ? (
                            <Rocket className="w-3 h-3" />
                          ) : (
                            <ShieldCheck className="w-3 h-3" />
                          )}
                          {row.kind}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {row.reason?.replace(/_/g, " ") ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground text-xs">
                          {new Date(row.created_at).toLocaleDateString()}
                        </span>
                        <span
                          className={`font-medium ${row.amount < 0 ? "text-destructive" : "text-emerald-600"}`}
                        >
                          {row.amount > 0 ? "+" : ""}
                          {row.amount}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Plan comparison */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold mb-4">Plans</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PLAN_ORDER.map((plan) => {
                  const f = features?.[plan as keyof typeof features];
                  const isCurrent = billing.membership.plan === plan;
                  const isHighlight = highlightPlan === plan;
                  return (
                    <div
                      key={plan}
                      className={`rounded-lg border p-4 ${
                        isHighlight
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-border"
                      } ${isCurrent ? "bg-primary/5" : ""}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold capitalize">
                          {PLAN_LABEL[plan]}
                        </h3>
                        {isCurrent && (
                          <Badge variant="secondary" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                      {f && (
                        <ul className="space-y-1 text-xs text-muted-foreground mb-3">
                          <li className="flex items-center gap-1">
                            <Check className="w-3 h-3 text-primary" />{" "}
                            {f.photo_limit} photos
                          </li>
                          {f.can_reply && (
                            <li className="flex items-center gap-1">
                              <Check className="w-3 h-3 text-primary" /> Reply
                              to reviews
                            </li>
                          )}
                          {f.jobs && (
                            <li className="flex items-center gap-1">
                              <Check className="w-3 h-3 text-primary" /> Post
                              jobs
                            </li>
                          )}
                          {f.search_boost && (
                            <li className="flex items-center gap-1">
                              <Check className="w-3 h-3 text-primary" /> Search
                              boost
                            </li>
                          )}
                          {f.featured_business_included && (
                            <li className="flex items-center gap-1">
                              <Check className="w-3 h-3 text-primary" />{" "}
                              Featured included
                            </li>
                          )}
                        </ul>
                      )}
                      {!isCurrent && plan !== "free" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          asChild
                        >
                          <Link to={`/for-businesses?plan=${plan}`}>
                            {PLAN_ORDER.indexOf(plan) >
                            PLAN_ORDER.indexOf(billing.membership.plan)
                              ? "Upgrade"
                              : "Downgrade"}
                          </Link>
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Invoices */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold mb-3">Invoices</h2>
              {billing.payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No invoices yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {billing.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-sm border-b border-border pb-2 last:border-0"
                    >
                      <div>
                        <p className="font-medium capitalize">
                          {p.product_type.replace(/_/g, " ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(p.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          Rs {p.amount_rs.toLocaleString()}
                        </p>
                        <Badge
                          variant={
                            p.status === "paid" ? "default" : "secondary"
                          }
                          className="text-xs capitalize"
                        >
                          {p.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
