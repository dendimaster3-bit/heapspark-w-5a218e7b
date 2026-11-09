import { createFileRoute } from "@tanstack/react-router";
import BusinessProfile from "@/pages/BusinessProfile";

export const Route = createFileRoute("/business/$businessSlug")({
  component: BusinessProfile,
});
