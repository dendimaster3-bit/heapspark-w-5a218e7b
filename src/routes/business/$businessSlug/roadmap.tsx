import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/business/$businessSlug/roadmap")({
  beforeLoad: ({ params }) => {
    // Public roadmap is deprecated — redirect to the business profile.
    throw redirect({
      to: "/business/$businessSlug",
      params,
    } as never);
  },
});
