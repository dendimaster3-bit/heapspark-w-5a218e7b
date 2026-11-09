import { createFileRoute } from "@tanstack/react-router";
import LocalityPage from "@/pages/LocalityPage";

export const Route = createFileRoute("/businesses/$districtSlug/$localitySlug")(
  {
    component: LocalityPage,
  },
);
