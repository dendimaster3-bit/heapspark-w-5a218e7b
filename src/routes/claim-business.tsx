import { createFileRoute } from "@tanstack/react-router";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { Link } from "@/lib/router-compat";

/**
 * /claim-business — the invite-to-claim flow was removed. Old invite links
 * now land here and direct owners to the standard claim flow.
 */
function ClaimBusinessPage() {
  return (
    <>
      <SEOHead
        title="Claim Your Business — Heapspark"
        description="Claim your business listing on Heapspark."
        canonical="/claim-business"
      />
      <div className="container max-w-2xl py-16 text-center space-y-4">
        <CheckCircle2 className="w-16 h-16 text-primary mx-auto" />
        <h1 className="text-3xl font-bold">Claim Your Business</h1>
        <p className="text-muted-foreground">
          Find your business on Heapspark and use the &ldquo;Own this business?
          Claim it — it&apos;s free&rdquo; box on its profile page. We&apos;ll
          call you to confirm, usually within 2 working days.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link to="/directory">Browse businesses</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </>
  );
}

export const Route = createFileRoute("/claim-business")({
  head: () => ({
    meta: [
      { title: "Claim Your Business — Heapspark" },
      {
        name: "description",
        content: "Claim your business listing on Heapspark.",
      },
      { property: "og:title", content: "Claim Your Business — Heapspark" },
      {
        property: "og:description",
        content: "Claim your business listing on Heapspark.",
      },
    ],
  }),
  component: ClaimBusinessPage,
});
