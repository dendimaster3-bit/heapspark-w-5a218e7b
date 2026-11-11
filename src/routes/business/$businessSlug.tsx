import { createFileRoute, notFound } from "@tanstack/react-router";
import BusinessProfile from "@/pages/BusinessProfile";
import { getBusinessBySlug } from "@/lib/directory.functions";

export const Route = createFileRoute("/business/$businessSlug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ["business", params.businessSlug],
      queryFn: () => getBusinessBySlug({ data: { slug: params.businessSlug } }),
      staleTime: 1000 * 60 * 5,
    });
    if (!data) throw notFound();
  },
  component: BusinessProfile,
});
