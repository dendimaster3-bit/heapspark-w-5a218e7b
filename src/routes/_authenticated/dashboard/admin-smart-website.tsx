import { createFileRoute } from "@tanstack/react-router";
import { Globe } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { AdminSubmissionsView } from "@/components/dashboard/AdminSubmissionsView";

export const Route = createFileRoute(
  "/_authenticated/dashboard/admin-smart-website",
)({
  head: () => ({
    meta: [
      { title: "Smart Website (Admin) | Heapspark Dashboard" },
      {
        name: "description",
        content: "Smart Website enquiries received through the site.",
      },
    ],
  }),
  component: AdminSmartWebsiteRoute,
});

function AdminSmartWebsiteRoute() {
  return (
    <div className="space-y-6">
      <SEOHead
        title="Smart Website (Admin) | Heapspark Dashboard"
        description="Smart Website enquiries received through the site."
        noIndex
      />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Globe className="w-6 h-6 text-primary" /> Smart website
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everyone who sent a Smart Website query. Export the CSV to follow up
          or send it to the team.
        </p>
      </div>

      <AdminSubmissionsView
        types={["smart_website"]}
        exportName="smart-website-queries"
      />
    </div>
  );
}
