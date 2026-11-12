import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";

/**
 * Site-wide Heapspark feedback widget.
 * Loads /widget.js with Heapspark's own public key so the floating
 * feedback button appears on every page. Business profile pages
 * (/business/{slug}) are skipped because they render their own
 * InlineWidget for that specific business.
 */
const HEAPSPARK_WIDGET_KEY = "hs_f9e2ebde4c2368f30d1a937d";

export function SiteFeedbackWidget() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Skip on business profile pages — they load their own widget
    if (pathname.startsWith("/business/")) return;

    // Avoid double-loading across navigations
    if (document.getElementById("hs-site-widget-script")) return;

    const script = document.createElement("script");
    script.id = "hs-site-widget-script";
    script.src = "/widget.js";
    script.async = true;
    script.setAttribute("data-key", HEAPSPARK_WIDGET_KEY);
    document.body.appendChild(script);

    return () => {
      script.remove();
      document
        .querySelectorAll(".hs-widget-btn, .hs-widget-panel")
        .forEach((n) => n.remove());
    };
  }, [pathname]);

  return null;
}
