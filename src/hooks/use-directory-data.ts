/**
 * Client hook that fetches live directory data (categories, businesses,
 * founding count, settings) from Cloud via server functions. Replaces the
 * hard-coded src/data/directory.ts arrays on consumer pages.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getActiveBusinesses,
  getCategories,
  getFeaturedBusinesses,
  getFoundingCount,
  getSettings,
  type BusinessRow,
  type CategoryRow,
  type SettingsRow,
} from "@/lib/directory.functions";

export function useCategories() {
  const fn = useServerFn(getCategories);
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useActiveBusinesses() {
  const fn = useServerFn(getActiveBusinesses);
  return useQuery({
    queryKey: ["businesses", "active"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useFeaturedBusinesses() {
  const fn = useServerFn(getFeaturedBusinesses);
  return useQuery({
    queryKey: ["businesses", "featured"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useFoundingCount() {
  const fn = useServerFn(getFoundingCount);
  return useQuery({
    queryKey: ["founding-count"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 2,
  });
}

export function useSettings() {
  const fn = useServerFn(getSettings);
  return useQuery({
    queryKey: ["settings"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 10,
  });
}

export type { BusinessRow, CategoryRow, SettingsRow };
