import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/creator/terms")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
