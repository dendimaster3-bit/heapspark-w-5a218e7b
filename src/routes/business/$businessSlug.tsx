import {
  createFileRoute,
  notFound,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import BusinessProfile from "@/pages/BusinessProfile";
import { getBusinessBySlug } from "@/lib/directory.functions";

export const Route = createFileRoute("/business/$businessSlug")({
  validateSearch: (search: Record<string, unknown>) => {
    const isPrev =
      search.preview === "true" ||
      search.preview === true ||
      search.preview === "1" ||
      search.preview === 1;
    return {
      review: search.review ? 1 : undefined,
      src: typeof search.src === "string" ? search.src : undefined,
      preview: isPrev ? (true as const) : undefined,
    };
  },
  loaderDeps: ({ search }) => ({ preview: !!search.preview }),
  loader: async ({ context, params, deps }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ["business", params.businessSlug, deps.preview],
      queryFn: () =>
        getBusinessBySlug({
          data: { slug: params.businessSlug, preview: deps.preview },
        }),
      staleTime: deps.preview ? 0 : 1000 * 60 * 5,
    });
    if (!data) throw notFound();
  },
  component: BusinessSlugLayout,
});

function BusinessSlugLayout() {
  // Use the actual browser location pathname — Route.useMatch().pathname
  // returns the parent route's own resolved path (e.g. /business/my-slug),
  // NOT the full URL, so it never ends with "/roadmap" and the child never
  // rendered. useRouterState gives us the real current URL.
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname.endsWith("/roadmap")) {
    return <Outlet />;
  }
  return <BusinessProfile />;
}
