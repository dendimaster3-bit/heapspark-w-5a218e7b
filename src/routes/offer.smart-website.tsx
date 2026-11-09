import { createFileRoute } from "@tanstack/react-router";
import SmartWebsite from "@/pages/SmartWebsite";

export const Route = createFileRoute("/offer/smart-website")({
  component: SmartWebsite,
});
