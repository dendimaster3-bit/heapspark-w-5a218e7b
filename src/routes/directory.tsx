import { createFileRoute } from "@tanstack/react-router";
import DirectorySearch from "@/pages/DirectorySearch";

export const Route = createFileRoute("/directory")({
  component: DirectorySearch,
});
