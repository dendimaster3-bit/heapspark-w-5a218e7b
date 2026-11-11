import { createFileRoute } from "@tanstack/react-router";
import CategoriesIndex from "@/pages/CategoriesIndex";
import { getActiveBusinesses, getCategories } from "@/lib/directory.functions";

export const Route = createFileRoute("/categories")({
  loader: async ({ context }) => {
    await Promise.all([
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
  },
  component: CategoriesIndex,
});
