import { createFileRoute } from "@tanstack/react-router";
import InviteBusinessPage from "@/pages/InviteBusiness";

export const Route = createFileRoute("/invite-business")({
  head: () => ({
    meta: [
      {
        title: "Invite a Business to Claim — Heapspark",
      },
      {
        name: "description",
        content:
          "Add a local business and invite the owner to claim it. Earn Rs 100 credit plus monthly cash rewards when they upgrade.",
      },
      {
        property: "og:title",
        content: "Invite a Business to Claim — Heapspark",
      },
      {
        property: "og:description",
        content:
          "Add a local business and invite the owner to claim it. Earn rewards when they upgrade.",
      },
    ],
  }),
  component: InviteBusinessPage,
});
