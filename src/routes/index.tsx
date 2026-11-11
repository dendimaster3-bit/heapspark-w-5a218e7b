import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import {
  getActiveBusinesses,
  getCategories,
  getFeaturedBusinesses,
  getFoundingCount,
  getSettings,
} from "@/lib/directory.functions";
import { getHomepageData } from "@/lib/homepage.functions";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["categories"],
        queryFn: () => getCategories(),
        staleTime: 1000 * 60 * 10,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["businesses", "featured"],
        queryFn: () => getFeaturedBusinesses(),
        staleTime: 1000 * 60 * 5,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["founding-count"],
        queryFn: () => getFoundingCount(),
        staleTime: 1000 * 60 * 2,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["settings"],
        queryFn: () => getSettings(),
        staleTime: 1000 * 60 * 10,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["businesses", "active"],
        queryFn: () => getActiveBusinesses(),
        staleTime: 1000 * 60 * 5,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["homepage-data"],
        queryFn: () => getHomepageData(),
        staleTime: 1000 * 60 * 2,
      }),
    ]);
  },
  component: Index,
});
