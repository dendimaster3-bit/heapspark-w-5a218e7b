import { createFileRoute } from "@tanstack/react-router";
import ComboLandingPage from "@/pages/ComboLandingPage";

export const Route = createFileRoute("/category/$categorySlug/$districtSlug")({
  component: ComboLandingPage,
});
