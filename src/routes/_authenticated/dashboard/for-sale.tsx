import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ForSaleDashboard } from "@/components/dashboard/ForSaleDashboard";
import { getDistricts } from "@/lib/phase2b.functions";

export const Route = createFileRoute("/_authenticated/dashboard/for-sale")({
  component: ForSaleRoute,
});

function ForSaleRoute() {
  const fetchDistricts = useServerFn(getDistricts);
  const { data: districts } = useQuery({
    queryKey: ["districts"],
    queryFn: () => fetchDistricts(),
    staleTime: 1000 * 60 * 10,
  });
  return (
    <ForSaleDashboard
      districts={((districts ?? []) as { slug: string; name: string }[]).map(
        (d) => ({ slug: d.slug, name: d.name }),
      )}
    />
  );
}
