import { createFileRoute } from "@tanstack/react-router";
import ProductPlate from "@/pages/ProductPlate";

export const Route = createFileRoute("/product/heapspark-plate")({
  component: ProductPlate,
});
