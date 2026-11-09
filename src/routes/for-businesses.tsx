import { createFileRoute } from "@tanstack/react-router";
import ForBusinesses from "@/pages/ForBusinesses";

export const Route = createFileRoute("/for-businesses")({
  component: ForBusinesses,
});
