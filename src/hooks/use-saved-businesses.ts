/**
 * Client hooks for saved (bookmarked) businesses.
 * Signed-in users only; returns empty list when not authenticated.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getMySavedBusinessIds,
  saveBusiness,
  removeSavedBusiness,
} from "@/lib/saved-businesses.functions";
import { useAuthSession } from "@/hooks/use-auth-session";

const SAVED_KEY = ["saved-businesses", "ids"] as const;

/** Read the signed-in user's saved business IDs (empty when signed out). */
export function useSavedBusinessIds() {
  const { user, loading } = useAuthSession();
  const fn = useServerFn(getMySavedBusinessIds);
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;

  const query = useQuery({
    queryKey: [...SAVED_KEY, userId],
    queryFn: () => fn(),
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
  });

  const ids = (query.data ?? []) as string[];
  const has = (businessId: string) => ids.includes(businessId);
  return { ids, has, loading, enabled: !!user };
}

/** Bookmark / unbookmark a single business, with optimistic updates. */
export function useToggleSavedBusiness() {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const saveFn = useServerFn(saveBusiness);
  const removeFn = useServerFn(removeSavedBusiness);
  const userId = user?.id ?? null;

  return useMutation({
    mutationFn: async ({
      businessId,
      save,
    }: {
      businessId: string;
      save: boolean;
    }) => {
      if (save) {
        await saveFn({ data: { businessId } });
      } else {
        await removeFn({ data: { businessId } });
      }
      return { businessId, save };
    },
    onMutate: async ({ businessId, save }) => {
      if (!userId) return;
      await queryClient.cancelQueries({
        queryKey: [...SAVED_KEY, userId],
      });
      const prev =
        queryClient.getQueryData<string[]>([...SAVED_KEY, userId]) ?? [];
      const next = save
        ? Array.from(new Set([...prev, businessId]))
        : prev.filter((id) => id !== businessId);
      queryClient.setQueryData([...SAVED_KEY, userId], next);
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx && userId) {
        queryClient.setQueryData([...SAVED_KEY, userId], ctx.prev);
      }
    },
  });
}
