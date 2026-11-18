import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPartnerAdminData,
  approvePartnerApplication,
  waitlistPartnerApplication,
  rejectPartnerApplication,
  releasePartnerSlot,
  addSubcategory,
  approveBarterDeal,
  declineBarterDeal,
  confirmBarterDelivery,
} from "@/lib/partner.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { AdminPartnerApplicationsTab } from "./partner-admin/AdminPartnerApplicationsTab";
import { AdminPartnerSlotsTab } from "./partner-admin/AdminPartnerSlotsTab";
import { AdminPartnerDeliverablesTab } from "./partner-admin/AdminPartnerDeliverablesTab";
import { AdminPartnerBarterTab } from "./partner-admin/AdminPartnerBarterTab";

type Tab = "applications" | "slots" | "partners" | "barter";

export function AdminPartnersDashboard() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("applications");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-partners-data"],
    queryFn: () => getPartnerAdminData(),
  });

  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>("all");
  const [addSubcatOpen, setAddSubcatOpen] = useState(false);
  const [newSubcatName, setNewSubcatName] = useState("");
  const [newSubcatCategory, setNewSubcatCategory] = useState("");

  const [agreedDealValues, setAgreedDealValues] = useState<
    Record<string, number>
  >({});

  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [deliveryPeriod, setDeliveryPeriod] = useState("November 2026");
  const [deliveryCredit, setDeliveryCredit] = useState<number>(2500);

  const approveAppMutation = useMutation({
    mutationFn: (applicationId: string) =>
      approvePartnerApplication({ data: { applicationId } }),
    onSuccess: (result: { success: boolean; checkoutUrl?: string }) => {
      if (result.checkoutUrl) {
        toast.success(
          "Application approved! Payment link created — send it to the partner.",
        );
        // Copy the checkout link to clipboard for the admin to share
        const fullUrl = `${window.location.origin}${result.checkoutUrl}`;
        navigator.clipboard?.writeText(fullUrl).catch(() => {});
        toast(`Checkout link copied: ${fullUrl}`, {
          description: "Share this with the partner to complete payment.",
        });
      } else {
        toast.success("Application approved! Partner slot assigned.");
      }
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to approve application"),
  });

  const waitlistAppMutation = useMutation({
    mutationFn: (applicationId: string) =>
      waitlistPartnerApplication({ data: { applicationId } }),
    onSuccess: () => {
      toast.success("Application moved to waitlist.");
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to waitlist"),
  });

  const rejectAppMutation = useMutation({
    mutationFn: (applicationId: string) =>
      rejectPartnerApplication({
        data: { applicationId, reason: "Declined by admin" },
      }),
    onSuccess: () => {
      toast.success("Application rejected.");
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to reject"),
  });

  const releaseSlotMutation = useMutation({
    mutationFn: (slotId: string) => releasePartnerSlot({ data: { slotId } }),
    onSuccess: () => {
      toast.success("Slot released and marked available.");
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to release slot"),
  });

  const addSubcatMutation = useMutation({
    mutationFn: () =>
      addSubcategory({
        data: { category_slug: newSubcatCategory, name: newSubcatName },
      }),
    onSuccess: () => {
      toast.success("Subcategory added successfully.");
      setAddSubcatOpen(false);
      setNewSubcatName("");
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to add subcategory"),
  });

  const approveBarterMutation = useMutation({
    mutationFn: ({
      dealId,
      agreedValueRs,
    }: {
      dealId: string;
      agreedValueRs: number;
    }) => approveBarterDeal({ data: { dealId, agreedValueRs } }),
    onSuccess: () => {
      toast.success("Barter deal approved.");
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to approve barter deal"),
  });

  const declineBarterMutation = useMutation({
    mutationFn: (dealId: string) => declineBarterDeal({ data: { dealId } }),
    onSuccess: () => {
      toast.success("Barter deal declined.");
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to decline barter deal"),
  });

  const confirmDeliveryMutation = useMutation({
    mutationFn: () =>
      confirmBarterDelivery({
        data: {
          deal_id: selectedDealId!,
          period_label: deliveryPeriod,
          credit_rs: deliveryCredit,
        },
      }),
    onSuccess: () => {
      toast.success(
        "Delivery confirmed & credit credited to business account!",
      );
      setDeliveryModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["admin-partners-data"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to confirm delivery"),
  });

  const stats = data?.stats ?? {
    total_slots: 94,
    categories_count: 17,
    taken_slots: 0,
    taken_revenue_rs: 0,
    applications_waiting: 0,
    barter_deals_active: 0,
    barter_credit_given_rs: 0,
  };

  const categories = data?.categories ?? [];
  const slots = data?.slots ?? [];
  const applications = data?.applications ?? [];
  const deliverables = data?.deliverables ?? [];
  const newBarter = data?.new_barter_proposals ?? [];
  const activeBarter = data?.active_barter_deals ?? [];

  return (
    <div className="space-y-8 text-foreground max-w-7xl mx-auto">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
          Dashboard › Admin
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight">Partners</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium mb-1">
            Partner slots
          </p>
          <p className="text-3xl font-extrabold">{stats.total_slots}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.categories_count} categories
          </p>
        </div>

        <div className="bg-card border rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium mb-1">
            Taken
          </p>
          <p className="text-3xl font-extrabold text-orange-500">
            {stats.taken_slots}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Rs {stats.taken_revenue_rs.toLocaleString()} / month
          </p>
        </div>

        <div className="bg-card border rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium mb-1">
            Applications waiting
          </p>
          <p className="text-3xl font-extrabold">
            {stats.applications_waiting}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            reply within 2 working days
          </p>
        </div>

        <div className="bg-card border rounded-2xl p-5 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium mb-1">
            Barter deals active
          </p>
          <p className="text-3xl font-extrabold">{stats.barter_deals_active}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Rs {stats.barter_credit_given_rs.toLocaleString()} credit given
          </p>
        </div>
      </div>

      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-card border">
        {(
          [
            { id: "applications", label: "Applications" },
            { id: "slots", label: "Slots" },
            { id: "partners", label: "Partners" },
            { id: "barter", label: "Barter deals" },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                active
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "applications" && (
        <AdminPartnerApplicationsTab
          applications={applications}
          isLoading={isLoading}
          onApprove={(id) => approveAppMutation.mutate(id)}
          onWaitlist={(id) => waitlistAppMutation.mutate(id)}
          onReject={(id) => rejectAppMutation.mutate(id)}
          isApproving={approveAppMutation.isPending}
          isWaitlisting={waitlistAppMutation.isPending}
          isRejecting={rejectAppMutation.isPending}
        />
      )}

      {tab === "slots" && (
        <AdminPartnerSlotsTab
          slots={slots}
          categories={categories}
          selectedCategoryFilter={selectedCategoryFilter}
          onFilterChange={setSelectedCategoryFilter}
          onOpenAddSubcategory={() => {
            if (categories.length > 0) {
              setNewSubcatCategory(categories[0].slug);
            }
            setAddSubcatOpen(true);
          }}
          onReleaseSlot={(id) => releaseSlotMutation.mutate(id)}
          isReleasing={releaseSlotMutation.isPending}
        />
      )}

      {tab === "partners" && (
        <AdminPartnerDeliverablesTab deliverables={deliverables} />
      )}

      {tab === "barter" && (
        <AdminPartnerBarterTab
          newBarter={newBarter}
          activeBarter={activeBarter}
          agreedDealValues={agreedDealValues}
          onSetAgreedValue={(dealId, val) =>
            setAgreedDealValues((prev) => ({ ...prev, [dealId]: val }))
          }
          onApproveDeal={(dealId, val) =>
            approveBarterMutation.mutate({ dealId, agreedValueRs: val })
          }
          onDeclineDeal={(dealId) => declineBarterMutation.mutate(dealId)}
          onOpenDeliveryModal={(dealId, credit) => {
            setSelectedDealId(dealId);
            setDeliveryCredit(credit);
            setDeliveryModalOpen(true);
          }}
          isApproving={approveBarterMutation.isPending}
          isDeclining={declineBarterMutation.isPending}
        />
      )}

      <Dialog open={addSubcatOpen} onOpenChange={setAddSubcatOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Subcategory</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Category
              </label>
              <Select
                value={newSubcatCategory}
                onValueChange={setNewSubcatCategory}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.slug}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Subcategory Name
              </label>
              <Input
                placeholder="e.g. Vintage clothing"
                value={newSubcatName}
                onChange={(e) => setNewSubcatName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddSubcatOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
              onClick={() => addSubcatMutation.mutate()}
              disabled={!newSubcatName.trim() || addSubcatMutation.isPending}
            >
              Add subcategory
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deliveryModalOpen} onOpenChange={setDeliveryModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Barter Delivery</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 text-sm">
            <p className="text-muted-foreground text-xs">
              Confirming this delivery adds Heapspark credit to the business
              owner's account credits ledger immediately.
            </p>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Period label
              </label>
              <Input
                value={deliveryPeriod}
                onChange={(e) => setDeliveryPeriod(e.target.value)}
                placeholder="e.g. November 2026"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Credit to add (Rs)
              </label>
              <Input
                type="number"
                value={deliveryCredit}
                onChange={(e) => setDeliveryCredit(Number(e.target.value) || 0)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeliveryModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold"
              onClick={() => confirmDeliveryMutation.mutate()}
              disabled={confirmDeliveryMutation.isPending}
            >
              Confirm & add credit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
