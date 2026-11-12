import { createFileRoute, notFound } from "@tanstack/react-router";
import BusinessProfile from "@/pages/BusinessProfile";
import { getBusinessBySlug } from "@/lib/directory.functions";

export const Route = createFileRoute("/business/$businessSlug")({
  validateSearch: (search: Record<string, unknown>) => ({
    review: search.review ? 1 : undefined,
    src: typeof search.src === "string" ? search.src : undefined,
    preview:
      search.preview === "true" ||
      search.preview === true ||
      search.preview === "1",
  }),
  loaderDeps: ({ search }) => ({ preview: search.preview }),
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
  component: BusinessProfile,
});
