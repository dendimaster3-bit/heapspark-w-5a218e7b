import { useEffect } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
  Outlet,
  useLocation,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import CookieConsent from "@/components/CookieConsent";
// WhatsAppChannelModal and SiteFeedbackWidget removed — features deprecated.
import NotFound from "@/pages/NotFound";
import { reportVibeError } from "@/lib/vibe-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { ensureProfile } from "@/lib/profiles.functions";
import appCss from "../styles.css?url";

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const ensure = useServerFn(ensureProfile);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === "SIGNED_IN") {
        try {
          await ensure();
          await queryClient.invalidateQueries({ queryKey: ["my-profile"] });
          router.invalidate();
        } catch {
          /* profile may already exist or email unconfirmed */
        }
      } else if (event === "SIGNED_OUT") {
        router.invalidate();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [queryClient, router, ensure]);

  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <CookieConsent />
          <ScrollToTop />
          <Layout>
            <Outlet />
          </Layout>
        </TooltipProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
    const err = error instanceof Error ? error : new Error(String(error));
    reportVibeError(err, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="mb-3 text-3xl font-bold">This page didn't load</h1>
        <p className="mb-6 text-muted-foreground">
          Something went wrong on our end. You can try again or return home.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <Link
            to="/"
            className="rounded-md border border-border px-4 py-2 font-medium text-foreground"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "author", content: "Heapspark" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        {
          rel: "icon",
          type: "image/png",
          href: "https://vibe.filesafe.space/meta/1777481850115067753/favicon.png",
        },
      ],
      scripts: [
        {
          src: "https://datafa.st/js/script.js",
          defer: true,
          "data-website-id": "dfid_L3uh6tJ3mD2VFIEWN27YO",
          "data-domain": "www.heapspark.com",
        },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFound,
    errorComponent: RootErrorComponent,
  },
);
