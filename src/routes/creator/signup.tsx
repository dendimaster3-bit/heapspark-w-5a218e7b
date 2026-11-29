import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/creator/signup")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
