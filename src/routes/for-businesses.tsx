import { createFileRoute } from "@tanstack/react-router";
import ForBusinesses from "@/pages/ForBusinesses";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/for-businesses")({
  head: () => ({
    meta: [
      { title: "List Your Business on Heapspark Mauritius | Heapspark" },
      {
        name: "description",
        content:
          "Join the Heapspark local business directory and give customers an easier way to discover, contact and review your business.",
      },
      {
        property: "og:title",
        content: "List Your Business on Heapspark Mauritius | Heapspark",
      },
      {
        property: "og:description",
        content:
          "Join the Heapspark local business directory and give customers an easier way to discover, contact and review your business.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: ({ error, reset }) => (
    <div className="container py-24 text-center max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
      <p className="text-muted-foreground text-sm mb-6">
        {error instanceof Error
          ? error.message
          : "Failed to load the business registration page."}
      </p>
      <div className="flex justify-center gap-3">
        <Button onClick={() => reset()}>Try again</Button>
        <Button variant="outline" asChild>
          <a href="/">Go home</a>
        </Button>
      </div>
    </div>
  ),
  component: ForBusinesses,
});
