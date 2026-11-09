import { createFileRoute } from "@tanstack/react-router";
import ReferralProgram from "@/pages/ReferralProgram";

export const Route = createFileRoute("/referral-program")({
  component: ReferralProgram,
});
