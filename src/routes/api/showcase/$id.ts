import { createFileRoute } from "@tanstack/react-router";
import { fetchPublicShowcase, logShowcaseEvent } from "@/lib/showcase.server";

export const Route = createFileRoute("/api/showcase/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const id = params.id;
        const url = new URL(request.url);
        const embed = url.searchParams.get("embed") === "1";

        const payload = await fetchPublicShowcase(id);
        if (!payload) {
          return new Response("Showcase not found", { status: 404 });
        }

        const visitorId =
          request.headers.get("x-showcase-visitor") ||
          (request.headers.get("x-forwarded-for") || "anon").slice(0, 64);
        void logShowcaseEvent(id, visitorId, "view");

        if (embed) {
          const html = renderIframeHtml(payload);
          return new Response(html, {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
        }

        return Response.json(payload, {
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});

function esc(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stars(rating: number): string {
  let s = "";
  for (let i = 1; i <= 5; i++)
    s += i <= Math.round(rating) ? "\u2605" : "\u2606";
  return s;
}

function renderIframeHtml(
  payload: Awaited<ReturnType<typeof fetchPublicShowcase>>,
): string {
  if (!payload) return "Not found";
  const accent = payload.accent || "#fc6602";
  const isLight = payload.theme === "light";
  const bg = isLight ? "#ffffff" : "#0a0a0a";
  const fg = isLight ? "#1a1a1a" : "#fafafa";
  const sub = isLight ? "#666666" : "#a0a0a0";
  const borderC = isLight ? "#eee" : "#222";
  const cardBg = isLight ? "#f7f7f7" : "#161616";

  const reviewCard = (r: (typeof payload.reviews)[number]) => `
    <div style="padding:12px 0;border-bottom:1px solid ${borderC}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <span style="font-size:14px;font-weight:600">${esc(r.author_name)}</span>
        <span style="color:${accent};font-size:14px">${stars(r.rating)}</span>
      </div>
      ${r.title ? `<p style="font-size:14px;font-weight:500;margin:0 0 4px">${esc(r.title)}</p>` : ""}
      <p style="font-size:12px;color:${sub};margin:0">${esc(r.body)}</p>
      ${r.reply && payload.show_replies ? `<div style="margin-top:8px;padding:8px;background:${cardBg};border-radius:8px"><span style="font-size:11px;font-weight:600">Business reply:</span> <span style="font-size:11px;color:${sub}">${esc(r.reply)}</span></div>` : ""}
      <a href="${r.profile_url}" target="_blank" rel="noopener" data-showcase-click="${r.id}" style="font-size:11px;color:${sub};text-decoration:none;margin-top:4px;display:inline-block">View on Heapspark \u2192</a>
    </div>`;

  let body = "";
  if (payload.layout === "badge") {
    body = `<div style="text-align:center;padding:16px 0"><span style="color:${accent};font-size:24px">${stars(5)}</span><br><span style="font-size:28px;font-weight:bold">${payload.rating_avg ?? "\u2014"}</span> <span style="font-size:13px;color:${sub}">${payload.review_count} reviews</span></div>`;
  } else {
    body = payload.reviews.map(reviewCard).join("");
  }

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:${bg};color:${fg};font-family:system-ui,-apple-system,sans-serif;padding:16px;max-width:600px;margin:0 auto}a{color:inherit}</style></head><body>
  <div style="display:flex;align-items:center;gap:8px;padding-bottom:12px;border-bottom:1px solid ${borderC}">
    <span style="font-size:24px;font-weight:bold">${payload.rating_avg ?? "\u2014"}</span>
    <span style="color:${accent};font-size:18px">${stars(5)}</span>
    <span style="font-size:12px;color:${sub}">${payload.review_count} reviews</span>
  </div>
  ${body}
  <div style="display:flex;align-items:center;justify-content:center;gap:6px;padding-top:12px;margin-top:8px;border-top:1px solid ${borderC}">
    <span style="font-size:11px;color:${sub}">Reviewed on</span>
    <span style="font-size:11px;font-weight:bold;color:${accent}">HEAPSPARK</span>
    <a href="https://heapspark.com/business/${payload.business_slug}" target="_blank" rel="noopener" data-showcase-click="footer" style="font-size:11px;color:${sub};text-decoration:none">\u00b7 Read all ${payload.review_count} reviews \u2192</a>
  </div>
  <script>
    document.querySelectorAll('[data-showcase-click]').forEach(function(a){
      a.addEventListener('click',function(){
        try{navigator.sendBeacon('/api/showcase/${payload.id}/click', a.getAttribute('data-showcase-click'));}catch(e){}
      });
    });
  </script>
  </body></html>`;
}
