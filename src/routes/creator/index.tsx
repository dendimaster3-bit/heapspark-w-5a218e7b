import { createFileRoute } from "@tanstack/react-router";
import CreatorLanding from "@/pages/CreatorLanding";
import { getCreatorSettings } from "@/lib/creator.functions";

export const Route = createFileRoute("/creator/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["creator-settings"],
      queryFn: () => getCreatorSettings(),
      staleTime: 1000 * 60 * 10,
    });
  },
  head: () => ({
    meta: [
      {
        title:
          "Heapspark Creators — Get paid to create for Mauritius' local businesses",
      },
      {
        name: "description",
        content:
          "Join Heapspark's creator platform. Get paid to make UGC videos, posts, reels and stories for local businesses across Mauritius.",
      },
      {
        property: "og:title",
        content: "Heapspark Creators — Get paid to create",
      },
      {
        property: "og:description",
        content:
          "Join Heapspark's creator platform. Get paid to make content for local businesses across Mauritius.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreatorLanding,
});
