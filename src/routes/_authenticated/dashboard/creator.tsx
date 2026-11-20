import { createFileRoute } from "@tanstack/react-router";
import CreatorDashboard from "@/components/dashboard/CreatorDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/creator")({
  component: CreatorDashboard,
});
