import { createFileRoute } from "@tanstack/react-router";
import LocationsIndex from "@/pages/LocationsIndex";

export const Route = createFileRoute("/locations")({
  component: LocationsIndex,
});
