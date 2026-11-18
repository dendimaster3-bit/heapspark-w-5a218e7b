import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import type { PartnerSlotItem } from "@/lib/partner.types";

interface Props {
  slots: PartnerSlotItem[];
  categories: Array<{ id: string; name: string; slug: string }>;
  selectedCategoryFilter: string;
  onFilterChange: (val: string) => void;
  onOpenAddSubcategory: () => void;
  onReleaseSlot: (id: string) => void;
  isReleasing: boolean;
}

export function AdminPartnerSlotsTab({
  slots,
  categories,
  selectedCategoryFilter,
  onFilterChange,
  onOpenAddSubcategory,
  onReleaseSlot,
  isReleasing,
}: Props) {
  const filteredSlots =
    selectedCategoryFilter === "all"
      ? slots
      : slots.filter((s) => s.category_slug === selectedCategoryFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-medium">
            Category:
          </span>
          <Select value={selectedCategoryFilter} onValueChange={onFilterChange}>
            <SelectTrigger className="w-56 h-9 text-xs">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          size="sm"
          variant="outline"
          className="font-medium text-xs h-9"
          onClick={onOpenAddSubcategory}
        >
          <Plus className="w-3.5 h-3.5 mr-1" /> Add subcategory
        </Button>
      </div>

      <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground uppercase tracking-wider bg-muted/40">
                <th className="py-3 px-4 font-semibold">Subcategory</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Partner</th>
                <th className="py-3 px-4 font-semibold">Since</th>
                <th className="py-3 px-4 font-semibold">Renews</th>
                <th className="py-3 px-4 font-semibold">Waitlist</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredSlots.map((slot) => (
                <tr
                  key={slot.id}
                  className="hover:bg-muted/20 transition-colors"
                >
                  <td className="py-3.5 px-4 font-bold">
                    {slot.subcategory_name}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        slot.status === "available"
                          ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          : slot.status === "under_review"
                            ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {slot.status === "available"
                        ? "Available"
                        : slot.status === "under_review"
                          ? "Under review"
                          : "Taken"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-medium">
                    {slot.partner_business_name || "—"}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-muted-foreground">
                    {slot.since
                      ? new Date(slot.since).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-muted-foreground">
                    {slot.renews_at
                      ? new Date(slot.renews_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-muted-foreground">
                    {slot.waitlist_count > 0
                      ? `${slot.waitlist_count} applications`
                      : "0"}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {slot.status === "taken" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-8 text-muted-foreground hover:text-red-500"
                        onClick={() => onReleaseSlot(slot.id)}
                        disabled={isReleasing}
                      >
                        Release
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
