import { createFileRoute, redirect } from "@tanstack/react-router";
import { lookupCode, incrementCodeClicks } from "@/lib/referral-core.server";

/**
 * /r/CODE — counts a click, stores the code in a first-party cookie for
 * referral_cookie_days, and redirects to /for-businesses.
 */
export const Route = createFileRoute("/r/$code")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const code = params.code.toUpperCase();
        const codeRow = await lookupCode(code);

        // Set cookie and redirect regardless (even if code invalid, redirect home)
        const settings = await import("@/lib/referral-core.server").then((m) =>
          m.getReferralSettings(),
        );
        const maxAge = settings.referral_cookie_days * 24 * 60 * 60;

        // Only count click for valid, non-disabled codes
        if (codeRow && !codeRow.disabled) {
          await incrementCodeClicks(code);
        }

        const headers = new Headers();
        headers.append(
          "Set-Cookie",
          `hs_ref=${encodeURIComponent(code)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`,
        );
        throw redirect({ to: "/for-businesses", headers });
      },
    },
  },
});
