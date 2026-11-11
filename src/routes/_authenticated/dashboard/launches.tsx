import { createFileRoute } from "@tanstack/react-router";
import { MyLaunchesDashboard } from "@/components/dashboard/MyLaunchesDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/launches")({
  head: () => ({
    meta: [
      { title: "My launches & upvotes | Heapspark Dashboard" },
      {
        name: "description",
        content: "Products you've launched and upvoted on Heapspark.",
      },
    ],
  }),
  component: () => <MyLaunchesDashboard />,
});
