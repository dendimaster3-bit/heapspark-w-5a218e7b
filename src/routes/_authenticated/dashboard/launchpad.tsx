import { createFileRoute } from "@tanstack/react-router";
import { LaunchpadDashboard } from "@/components/dashboard/LaunchpadDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/launchpad")({
  head: () => ({
    meta: [
      { title: "Launchpad | Heapspark Dashboard" },
      {
        name: "description",
        content: "Launch new products and services on the Heapspark Launchpad.",
      },
    ],
  }),
  component: () => <LaunchpadDashboard />,
});
