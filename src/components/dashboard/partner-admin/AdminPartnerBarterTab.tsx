import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PartnerAdminBarterDeal } from "@/lib/partner.types";

interface Props {
  newBarter: PartnerAdminBarterDeal[];
  activeBarter: PartnerAdminBarterDeal[];
  agreedDealValues: Record<string, number>;
  onSetAgreedValue: (dealId: string, val: number) => void;
  onApproveDeal: (dealId: string, val: number) => void;
  onDeclineDeal: (dealId: string) => void;
  onOpenDeliveryModal: (dealId: string, credit: number) => void;
  isApproving: boolean;
  isDeclining: boolean;
}

export function AdminPartnerBarterTab({
  newBarter,
  activeBarter,
  agreedDealValues,
  onSetAgreedValue,
  onApproveDeal,
  onDeclineDeal,
  onOpenDeliveryModal,
  isApproving,
  isDeclining,
}: Props) {
  return (
    <div className="space-y-8">
      {/* New proposals section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">New proposals</h2>
        {newBarter.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground border rounded-2xl bg-card">
            No new barter proposals at this time.
          </div>
        ) : (
          <div className="space-y-3">
            {newBarter.map((deal) => {
              const agreedVal =
                agreedDealValues[deal.id] ?? deal.estimated_value_rs;
              return (
                <div
                  key={deal.id}
                  className="bg-card border rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-foreground">
                        {deal.business_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {deal.applicant_name} · {deal.phone}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Offers: {deal.offer_desc} · estimates Rs{" "}
                      {deal.estimated_value_rs.toLocaleString()}/
                      {deal.frequency} · wants {deal.requested_perks}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>Agreed Rs/month</span>
                      <Input
                        type="number"
                        value={agreedVal}
                        onChange={(e) =>
                          onSetAgreedValue(deal.id, Number(e.target.value) || 0)
                        }
                        className="w-24 h-8 text-xs font-semibold"
                      />
                    </div>

                    <Button
                      size="sm"
                      className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs h-8 px-4"
                      onClick={() => onApproveDeal(deal.id, agreedVal)}
                      disabled={isApproving}
                    >
                      Approve deal
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8 text-muted-foreground hover:text-red-500"
                      onClick={() => onDeclineDeal(deal.id)}
                      disabled={isDeclining}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active deals & confirm deliveries */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Active deals · confirm deliveries</h2>
        <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground uppercase tracking-wider bg-muted/40">
                  <th className="py-3 px-4 font-semibold">Barter partner</th>
                  <th className="py-3 px-4 font-semibold">They give</th>
                  <th className="py-3 px-4 font-semibold">Value</th>
                  <th className="py-3 px-4 font-semibold">Delivery action</th>
                  <th className="py-3 px-4 font-semibold">Credit balance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {activeBarter.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No active barter partners yet.
                    </td>
                  </tr>
                ) : (
                  activeBarter.map((deal) => (
                    <tr
                      key={deal.id}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-foreground">
                          {deal.business_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {deal.applicant_name}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted-foreground max-w-xs">
                        {deal.offer_desc}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        Rs{" "}
                        {(
                          deal.agreed_value_rs || deal.estimated_value_rs
                        ).toLocaleString()}{" "}
                        / month
                      </td>
                      <td className="py-3.5 px-4">
                        <Button
                          size="sm"
                          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs h-8"
                          onClick={() =>
                            onOpenDeliveryModal(
                              deal.id,
                              deal.agreed_value_rs ||
                                deal.estimated_value_rs ||
                                2500,
                            )
                          }
                        >
                          Confirm delivered - add credit
                        </Button>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-extrabold text-foreground">
                        Rs {deal.total_credit_rs.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
