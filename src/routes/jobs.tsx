import { createFileRoute } from "@tanstack/react-router";
import { Outlet } from "@/lib/router-compat";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "Jobs in Mauritius | Heapspark" },
      {
        name: "description",
        content:
          "Browse job openings from local Mauritian businesses. Search by keyword, district, category, job type and salary.",
      },
      { property: "og:title", content: "Jobs in Mauritius | Heapspark" },
      {
        property: "og:description",
        content:
          "Browse job openings from local Mauritian businesses on Heapspark.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <Outlet />,
});
