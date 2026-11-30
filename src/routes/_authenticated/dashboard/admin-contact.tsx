import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { AdminSubmissionsView } from "@/components/dashboard/AdminSubmissionsView";

export const Route = createFileRoute("/_authenticated/dashboard/admin-contact")(
  {
    head: () => ({
      meta: [
        { title: "Contact (Admin) | Heapspark Dashboard" },
        {
          name: "description",
          content: "Everyone who contacted Heapspark through the contact form.",
        },
      ],
    }),
    component: AdminContactRoute,
  },
);

function AdminContactRoute() {
  return (
    <div className="space-y-6">
      <SEOHead
        title="Contact (Admin) | Heapspark Dashboard"
        description="Everyone who contacted Heapspark through the contact form."
        noIndex
      />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="w-6 h-6 text-primary" /> Contact
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everyone who contacted us via the contact form. Export the CSV to
          follow up.
        </p>
      </div>

      <AdminSubmissionsView types={["contact"]} exportName="contact-messages" />
    </div>
  );
}
