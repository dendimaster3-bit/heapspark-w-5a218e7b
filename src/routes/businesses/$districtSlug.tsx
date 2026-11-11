import { createFileRoute, notFound } from "@tanstack/react-router";
import DistrictPage from "@/pages/DistrictPage";
import { getActiveBusinesses } from "@/lib/directory.functions";
import { getDistricts, getLocalities } from "@/lib/phase2b.functions";

export const Route = createFileRoute("/businesses/$districtSlug")({
  loader: async ({ context, params }) => {
    const [districts] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["districts"],
        queryFn: () => getDistricts(),
        staleTime: 1000 * 60 * 30,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["localities"],
        queryFn: () => getLocalities(),
        staleTime: 1000 * 60 * 30,
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["businesses", "active"],
        queryFn: () => getActiveBusinesses(),
        staleTime: 1000 * 60 * 5,
      }),
    ]);
    if (!districts.find((d) => d.slug === params.districtSlug)) {
      throw notFound();
    }
  },
  component: DistrictPage,
});
