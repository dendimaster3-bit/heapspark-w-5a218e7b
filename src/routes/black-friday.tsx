import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/black-friday")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
