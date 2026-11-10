// Heapspark Review Showcase embed script (Phase 4B)
// Usage: <div data-heapspark-showcase="SHOWCASE_ID"></div><script src="https://heapspark.com/showcase.js" async></script>
// Renders inside Shadow DOM so the host site's CSS cannot break it.
(function () {
  "use strict";

  function init() {
    var nodes = document.querySelectorAll("[data-heapspark-showcase]");
    nodes.forEach(function (node) {
      if (node.getAttribute("data-hs-init")) return;
      node.setAttribute("data-hs-init", "1");
      renderShowcase(node);
    });
  }

  function renderShowcase(node) {
    var id = node.getAttribute("data-heapspark-showcase");
    if (!id) return;

    // Shadow DOM
    var shadow = node.attachShadow
      ? node.attachShadow({ mode: "open" })
      : null;
    var container = shadow || node;
    container.innerHTML = '<div style="padding:24px;text-align:center;font-family:system-ui,sans-serif;color:#888">Loading reviews…</div>';

    // Lazy: use IntersectionObserver
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            io.disconnect();
            loadShowcase(id, container, shadow);
          }
        });
      });
      io.observe(node);
    } else {
      loadShowcase(id, container, shadow);
    }
  }

  function loadShowcase(id, container, shadow) {
    fetch("https://heapspark.com/api/showcase/" + id)
      .then(function (r) {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then(function (data) {
        renderHtml(data, container, shadow, id);
      })
      .catch(function () {
        container.innerHTML =
          '<div style="padding:24px;text-align:center;font-family:system-ui,sans-serif;color:#888">Reviews unavailable.</div>';
      });
  }

  function stars(rating, accent) {
    var s = "";
    for (var i = 1; i <= 5; i++) s += i <= Math.round(rating) ? "★" : "☆";
    return s;
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">");
  }

  function renderHtml(data, container, shadow, id) {
    var accent = data.accent || "#fc6602";
    var isLight = data.theme === "light";
    var bg = isLight ? "#ffffff" : "#0a0a0a";
    var fg = isLight ? "#1a1a1a" : "#fafafa";
    var sub = isLight ? "#666666" : "#a0a0a0";
    var borderC = isLight ? "#eee" : "#222";

    var css =
      ":host{all:initial}" +
      ".hs-wrap{background:" + bg + ";color:" + fg + ";font-family:system-ui,-apple-system,sans-serif;padding:16px;max-width:600px;margin:0 auto;border-radius:12px}" +
      ".hs-head{display:flex;align-items:center;gap:8px;padding-bottom:12px;border-bottom:1px solid " + borderC + "}" +
      ".hs-score{font-size:24px;font-weight:bold}" +
      ".hs-stars{color:" + accent + ";font-size:18px}" +
      ".hs-count{font-size:12px;color:" + sub + "}" +
      ".hs-rev{padding:12px 0;border-bottom:1px solid " + borderC + "}" +
      ".hs-rev-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}" +
      ".hs-author{font-size:14px;font-weight:600}" +
      ".hs-rstars{color:" + accent + ";font-size:14px}" +
      ".hs-title{font-size:14px;font-weight:500;margin:0 0 4px}" +
      ".hs-body{font-size:12px;color:" + sub + ";margin:0}" +
      ".hs-reply{margin-top:8px;padding:8px;background:" + (isLight ? "#f7f7f7" : "#161616") + ";border-radius:8px;font-size:11px;color:" + sub + "}" +
      ".hs-link{font-size:11px;color:" + sub + ";text-decoration:none;margin-top:4px;display:inline-block}" +
      ".hs-badge{text-align:center;padding:16px 0}" +
      ".hs-footer{display:flex;align-items:center;justify-content:center;gap:6px;padding-top:12px;margin-top:8px;border-top:1px solid " + borderC + "}" +
      ".hs-foot-txt{font-size:11px;color:" + sub + "}" +
      ".hs-foot-brand{font-size:11px;font-weight:bold;color:" + accent + "}" +
      ".hs-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:12px}" +
      ".hs-card{padding:10px;border-radius:8px;background:" + (isLight ? "#f7f7f7" : "#161616") + "}" +
      "@media(max-width:320px){.hs-grid{grid-template-columns:1fr}}";

    var html = '<style>' + css + '</style><div class="hs-wrap" role="region" aria-label="Reviews">';

    // Header
    html +=
      '<div class="hs-head"><span class="hs-score">' + (data.rating_avg || "—") + '</span>' +
      '<span class="hs-stars">' + stars(5, accent) + '</span>' +
      '<span class="hs-count">' + data.review_count + ' reviews</span></div>';

    if (data.layout === "badge") {
      html +=
        '<div class="hs-badge"><span class="hs-stars" style="font-size:24px">' + stars(5, accent) + '</span><br>' +
        '<span class="hs-score">' + (data.rating_avg || "—") + '</span> ' +
        '<span class="hs-count">' + data.review_count + ' reviews</span></div>';
    } else if (data.layout === "grid") {
      html += '<div class="hs-grid">';
      data.reviews.slice(0, 4).forEach(function (r) {
        html +=
          '<div class="hs-card"><span class="hs-rstars">' + stars(r.rating, accent) + '</span>' +
          (r.title ? '<p class="hs-title">' + esc(r.title) + '</p>' : "") +
          '<p class="hs-count">' + esc(r.author_name) + '</p></div>';
      });
      html += "</div>";
    } else {
      // list + carousel both render as list
      data.reviews.forEach(function (r) {
        html +=
          '<div class="hs-rev"><div class="hs-rev-top"><span class="hs-author">' + esc(r.author_name) + '</span>' +
          '<span class="hs-rstars">' + stars(r.rating, accent) + '</span></div>' +
          (r.title ? '<p class="hs-title">' + esc(r.title) + '</p>' : "") +
          '<p class="hs-body">' + esc(r.body) + '</p>';
        if (r.reply && data.show_replies) {
          html += '<div class="hs-reply"><strong>Business reply:</strong> ' + esc(r.reply) + '</div>';
        }
        html +=
          '<a class="hs-link" href="' + r.profile_url + '" target="_blank" rel="noopener" data-click="' + r.id + '">View on Heapspark →</a></div>';
      });
    }

    // Footer (always on)
    html +=
      '<div class="hs-footer"><span class="hs-foot-txt">Reviewed on</span>' +
      '<span class="hs-foot-brand">HEAPSPARK</span>' +
      '<a class="hs-foot-txt" href="https://heapspark.com/business/' + data.business_slug + '" target="_blank" rel="noopener" data-click="footer">· Read all ' + data.review_count + ' reviews →</a></div>';

    html += "</div>";

    container.innerHTML = html;

    // Track clicks
    var root = shadow || node;
    root.querySelectorAll("[data-click]").forEach(function (a) {
      a.addEventListener("click", function () {
        try {
          navigator.sendBeacon(
            "https://heapspark.com/api/showcase/" + id + "/click",
            a.getAttribute("data-click"),
          );
        } catch (e) {}
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
