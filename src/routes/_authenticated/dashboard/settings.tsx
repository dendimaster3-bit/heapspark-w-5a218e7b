import { createFileRoute } from "@tanstack/react-router";
import { DashboardSettings } from "@/components/dashboard/DashboardSettings";

export const Route = createFileRoute("/_authenticated/dashboard/settings")({
  component: DashboardSettings,
});
