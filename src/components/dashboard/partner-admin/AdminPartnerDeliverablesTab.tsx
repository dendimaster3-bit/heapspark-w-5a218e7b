import type { PartnerAdminDeliverable } from "@/lib/partner.types";

interface Props {
  deliverables: PartnerAdminDeliverable[];
}

export function AdminPartnerDeliverablesTab({ deliverables }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        What each partner is owed this month. The partner sees the same
        checklist and report on their Partnership page.
      </p>

      <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground uppercase tracking-wider bg-muted/40">
                <th className="py-3 px-4 font-semibold">Partner · Slot</th>
                <th className="py-3 px-4 font-semibold">Paid</th>
                <th className="py-3 px-4 font-semibold">Website</th>
                <th className="py-3 px-4 font-semibold">Community</th>
                <th className="py-3 px-4 font-semibold">Ads spent</th>
                <th className="py-3 px-4 font-semibold">Posts</th>
                <th className="py-3 px-4 font-semibold">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deliverables.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-muted-foreground"
                  >
                    No active partner deliverables yet. Approve an application
                    to activate a partner.
                  </td>
                </tr>
              ) : (
                deliverables.map((d) => (
                  <tr
                    key={d.id}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-foreground">
                        {d.partner_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {d.subcategory_name}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        {d.paid_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">
                      {d.website_status}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground">
                      {d.community_status}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">
                      {d.ad_spent_label}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">
                      {d.posts_label}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground">
                      {d.report_status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
