import { createFileRoute } from "@tanstack/react-router";
import ProductStand from "@/pages/ProductStand";

export const Route = createFileRoute("/product/heapspark-stand")({
  component: ProductStand,
});
