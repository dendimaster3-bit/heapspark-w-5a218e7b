import { createFileRoute } from "@tanstack/react-router";
import { RoadmapDashboard } from "@/components/dashboard/RoadmapDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/roadmap")({
  component: RoadmapDashboard,
});
