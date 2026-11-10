import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  fetchWidgetConfig,
  isDomainAllowed,
  checkRateLimit,
  logSubmission,
  submitFeedback,
} from "@/lib/widget-public.server";

/**
 * Public widget feedback submit (cross-origin).
 * POST /api/widget/submit
 * Body: { key, type, title, body?, page_url?, screenshot_url?, email?, author_name?, token? }
 * Guests must give an email; signed-in users resolved from a bearer token.
 */
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  return "0.0.0.0";
}

const submitSchema = z.object({
  key: z.string().min(1).max(100),
  type: z.enum(["report_issue", "request_feature", "share_feedback"]),
  title: z.string().min(1).max(200),
  body: z.string().max(5000).optional(),
  page_url: z.string().max(500).optional(),
  screenshot_url: z.string().max(500).optional(),
  email: z.string().email().optional(),
  author_name: z.string().max(120).optional(),
});

export const Route = createFileRoute("/api/widget/submit")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, { status: 204, headers: corsHeaders() }),
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json(
            { ok: false, error: "Invalid JSON" },
            { status: 400, headers: corsHeaders() },
          );
        }
        const parsed = submitSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { ok: false, error: "Invalid payload" },
            { status: 400, headers: corsHeaders() },
          );
        }
        const data = parsed.data;

        const config = await fetchWidgetConfig(data.key);
        if (!config) {
          return Response.json(
            { ok: false, error: "Widget not found" },
            { status: 404, headers: corsHeaders() },
          );
        }

        // Domain check
        const origin = request.headers.get("origin");
        const referer = request.headers.get("referer");
        if (!isDomainAllowed(config, origin, referer)) {
          return Response.json(
            { ok: false, error: "Domain not allowed" },
            { status: 403, headers: corsHeaders() },
          );
        }

        // Resolve signed-in user from bearer token (optional)
        let userId: string | undefined;
        const auth = request.headers.get("authorization");
        if (auth && auth.startsWith("Bearer ")) {
          const token = auth.slice(7);
          userId = await resolveUserFromToken(token);
        }

        // Guests must give an email
        if (!userId && !data.email) {
          return Response.json(
            { ok: false, error: "Email is required for guests" },
            { status: 400, headers: corsHeaders() },
          );
        }

        // Rate limit
        const ip = clientIp(request);
        const rl = await checkRateLimit(data.key, ip, "feedback");
        if (!rl.ok) {
          return Response.json(
            { ok: false, error: "Too many submissions. Try again later." },
            { status: 429, headers: corsHeaders() },
          );
        }

        try {
          const result = await submitFeedback({
            public_key: data.key,
            type: data.type,
            title: data.title,
            body: data.body,
            page_url: data.page_url,
            screenshot_url: data.screenshot_url,
            email: data.email,
            author_name: data.author_name,
            user_id: userId,
          });
          await logSubmission(data.key, ip, "feedback");
          return Response.json(
            { ok: true, id: result.id },
            { headers: corsHeaders() },
          );
        } catch (err) {
          console.error("[widget/submit]", err);
          return Response.json(
            { ok: false, error: "Failed to submit" },
            { status: 500, headers: corsHeaders() },
          );
        }
      },
    },
  },
});

async function resolveUserFromToken(
  token: string,
): Promise<string | undefined> {
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return undefined;
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data } = await client.auth.getUser(token);
    return data.user?.id;
  } catch {
    return undefined;
  }
}
