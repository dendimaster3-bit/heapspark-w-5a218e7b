import { createFileRoute } from "@tanstack/react-router";
import { BillingPage } from "@/components/dashboard/BillingPage";

export const Route = createFileRoute("/_authenticated/dashboard/billing")({
  component: BillingPage,
});
