import { createFileRoute } from "@tanstack/react-router";
import { fetchWidgetConfig } from "@/lib/widget-public.server";

/**
 * Public widget config endpoint (cross-origin).
 * GET /api/widget/config?key=PUBLIC_KEY
 * Returns the plan-clamped widget config for the embed script.
 */
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export const Route = createFileRoute("/api/widget/config")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, { status: 204, headers: corsHeaders() }),
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const key = url.searchParams.get("key");
        if (!key) {
          return Response.json(
            { ok: false, error: "Missing key" },
            { status: 400, headers: corsHeaders() },
          );
        }
        try {
          const config = await fetchWidgetConfig(key);
          if (!config) {
            return Response.json(
              { ok: false, error: "Widget not found or disabled" },
              { status: 404, headers: corsHeaders() },
            );
          }
          return Response.json(
            { ok: true, config },
            { headers: corsHeaders() },
          );
        } catch (err) {
          console.error("[widget/config]", err);
          return Response.json(
            { ok: false, error: "Server error" },
            { status: 500, headers: corsHeaders() },
          );
        }
      },
    },
  },
});
