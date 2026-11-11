import { createFileRoute, notFound } from "@tanstack/react-router";
import CategoryPage from "@/pages/CategoryPage";
import { getActiveBusinesses, getCategories } from "@/lib/directory.functions";

export const Route = createFileRoute("/category/$categorySlug")({
  loader: async ({ context, params }) => {
    const [categories] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["categories"],
        queryFn: () => getCategories(),
        staleTime: 1000 * 60 * 10,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["businesses", "active"],
        queryFn: () => getActiveBusinesses(),
        staleTime: 1000 * 60 * 5,
      }),
    ]);
    if (!categories.find((c) => c.slug === params.categorySlug)) {
      throw notFound();
    }
  },
  component: CategoryPage,
});
