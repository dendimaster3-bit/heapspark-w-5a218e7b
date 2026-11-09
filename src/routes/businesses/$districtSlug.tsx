import { createFileRoute } from "@tanstack/react-router";
import DistrictPage from "@/pages/DistrictPage";

export const Route = createFileRoute("/businesses/$districtSlug")({
  component: DistrictPage,
});
