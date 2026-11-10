import { useEffect, useRef } from "react";
import { useAuthSession } from "@/hooks/use-auth-session";
import { supabase } from "@/integrations/supabase/client";

/**
 * Renders the Heapspark feedback widget inline on a business profile page.
 * Loads /widget.js with the business's public key and bridges the signed-in
 * session so the "Leave review" tab works without a separate sign-in.
 */
export function InlineWidget({ publicKey }: { publicKey: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { session } = useAuthSession();

  useEffect(() => {
    if (!publicKey || !containerRef.current) return;

    // Avoid double-loading
    if (containerRef.current.querySelector("script")) return;

    const script = document.createElement("script");
    script.src = "/widget.js";
    script.async = true;
    script.setAttribute("data-key", publicKey);
    containerRef.current.appendChild(script);

    // Bridge session once the widget API is available
    const bridge = async () => {
      if (
        window.HeapsparkWidget &&
        typeof window.HeapsparkWidget.setSession === "function"
      ) {
        if (session) {
          const { data } = await supabase
            .from("profiles")
            .select("full_name, avatar_url")
            .eq("id", session.user.id)
            .maybeSingle();
          const name =
            (data as { full_name?: string } | null)?.full_name ||
            session.user.email ||
            "User";
          const avatar =
            (data as { avatar_url?: string } | null)?.avatar_url || null;
          const token = session.access_token;
          window.HeapsparkWidget.setSession(token, name, avatar);
        }
      } else {
        setTimeout(bridge, 300);
      }
    };
    bridge();

    return () => {
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, [publicKey, session]);

  return <div ref={containerRef} aria-hidden />;
}

declare global {
  interface Window {
    HeapsparkWidget?: {
      setSession?: (token: string, name: string, avatar: string | null) => void;
      open?: () => void;
    };
  }
}
