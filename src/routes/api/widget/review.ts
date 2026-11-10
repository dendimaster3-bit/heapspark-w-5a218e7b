import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  fetchWidgetConfig,
  isDomainAllowed,
  checkRateLimit,
  logSubmission,
  submitWidgetReview,
  fetchWidgetReviews,
} from "@/lib/widget-public.server";

/**
 * Public widget review submit + latest reviews (cross-origin).
 * POST /api/widget/review  — submit a review (signed-in only, source='widget')
 * GET  /api/widget/review?key=KEY — latest 5 published reviews + average
 */
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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

const reviewSchema = z.object({
  key: z.string().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(200),
  body: z.string().min(30).max(5000),
  photos: z.array(z.string().url()).max(3).optional(),
  author_name: z.string().min(1).max(120),
  author_avatar_url: z.string().url().nullable().optional(),
});

export const Route = createFileRoute("/api/widget/review")({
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
          const data = await fetchWidgetReviews(key);
          return Response.json(
            { ok: true, ...data },
            { headers: corsHeaders() },
          );
        } catch (err) {
          console.error("[widget/review GET]", err);
          return Response.json(
            { ok: false, error: "Server error" },
            { status: 500, headers: corsHeaders() },
          );
        }
      },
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
        const parsed = reviewSchema.safeParse(body);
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

        const origin = request.headers.get("origin");
        const referer = request.headers.get("referer");
        if (!isDomainAllowed(config, origin, referer)) {
          return Response.json(
            { ok: false, error: "Domain not allowed" },
            { status: 403, headers: corsHeaders() },
          );
        }

        // Signed-in only
        const auth = request.headers.get("authorization");
        if (!auth || !auth.startsWith("Bearer ")) {
          return Response.json(
            { ok: false, error: "Sign in required to leave a review" },
            { status: 401, headers: corsHeaders() },
          );
        }
        const token = auth.slice(7);
        const userId = await resolveUserFromToken(token);
        if (!userId) {
          return Response.json(
            { ok: false, error: "Invalid session" },
            { status: 401, headers: corsHeaders() },
          );
        }

        // Rate limit
        const ip = clientIp(request);
        const rl = await checkRateLimit(data.key, ip, "review");
        if (!rl.ok) {
          return Response.json(
            { ok: false, error: "Too many submissions. Try again later." },
            { status: 429, headers: corsHeaders() },
          );
        }

        try {
          const result = await submitWidgetReview({
            public_key: data.key,
            user_id: userId,
            author_name: data.author_name,
            author_avatar_url: data.author_avatar_url,
            rating: data.rating,
            title: data.title,
            body: data.body,
            photos: data.photos,
          });
          await logSubmission(data.key, ip, "review");
          return Response.json(
            { ok: true, id: result.id },
            { headers: corsHeaders() },
          );
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : "Failed to submit review";
          console.error("[widget/review POST]", msg);
          return Response.json(
            { ok: false, error: msg },
            { status: 400, headers: corsHeaders() },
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
