import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/software/heapspark-ai")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
