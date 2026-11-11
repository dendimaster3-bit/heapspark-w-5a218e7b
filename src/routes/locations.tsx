import { createFileRoute } from "@tanstack/react-router";
import LocationsIndex from "@/pages/LocationsIndex";
import { getActiveBusinesses } from "@/lib/directory.functions";
import { getDistricts, getLocalities } from "@/lib/phase2b.functions";

export const Route = createFileRoute("/locations")({
  loader: async ({ context }) => {
    await Promise.all([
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
  },
  component: LocationsIndex,
});
