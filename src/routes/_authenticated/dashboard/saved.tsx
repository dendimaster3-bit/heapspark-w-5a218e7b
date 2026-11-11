import { createFileRoute } from "@tanstack/react-router";
import { SavedAndEnquiriesDashboard } from "@/components/dashboard/SavedAndEnquiriesDashboard";

export const Route = createFileRoute("/_authenticated/dashboard/saved")({
  component: SavedAndEnquiriesDashboard,
});
