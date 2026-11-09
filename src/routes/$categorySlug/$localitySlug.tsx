import { createFileRoute } from "@tanstack/react-router";
import ComboLandingPage from "@/pages/ComboLandingPage";

export const Route = createFileRoute("/$categorySlug/$localitySlug")({
  component: ComboLandingPage,
});
