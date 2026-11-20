import { createFileRoute } from "@tanstack/react-router";
import CreatorTerms from "@/pages/CreatorTerms";

export const Route = createFileRoute("/creator/terms")({
  head: () => ({
    meta: [
      { title: "Creator Terms — Heapspark Creators" },
      {
        name: "description",
        content:
          "The terms for Heapspark creators: 18+, disclosure on every paid post, content rights, 3-day hold, strikes and payouts.",
      },
      { property: "og:title", content: "Creator Terms — Heapspark Creators" },
      {
        property: "og:description",
        content: "The terms for Heapspark creators.",
      },
    ],
  }),
  component: CreatorTerms,
});
