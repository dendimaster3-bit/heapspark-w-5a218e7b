import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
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
  const match = Route.useMatch();
  // If a child route like /roadmap is active, render Outlet
  if (match.pathname.endsWith("/roadmap")) {
    return <Outlet />;
  }
  return <BusinessProfile />;
}
