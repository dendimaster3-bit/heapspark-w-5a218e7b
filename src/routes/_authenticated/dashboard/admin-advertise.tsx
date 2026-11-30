import { createFileRoute } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { AdminSubmissionsView } from "@/components/dashboard/AdminSubmissionsView";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-advertise",
)({
  head: () => ({
    meta: [
      { title: "Advertise (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content:
          "Advertise-with-us queries: main ad spot, featured business, premium category spot and audit business.",
      },
    ],
  }),
  component: AdminAdvertiseRoute,
});

function AdminAdvertiseRoute() {
  return (
    <div className="space-y-6">
      <SEOHead
        title="Advertise (Admin) | Heapspark Dashboard"
        description="Advertise-with-us queries across all four products."
        noIndex
      />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-primary" /> Advertise
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All queries received for Main Ad Spot, Featured Business, Premium
          Category Spot and Audit Business. Export the CSV to follow up.
        </p>
      </div>

      <AdminSubmissionsView
        types={["advertise"]}
        exportName="advertise-queries"
      />
    </div>
  );
}
