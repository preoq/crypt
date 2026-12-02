import type { CryptDetail, RecentNote, UpdateCryptBody } from '@crypt/contract';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { cryptsQuery, patchCrypt, removeCrypt, updateCryptList } from '../../shared/crypts.api';
import { cryptCounts, fakeLatency, recentNotes } from '../../shared/fixtures';

const cryptKey = (cryptId: string) => ['crypts', cryptId];

/** Drops a deleted crypt's own queries (detail, recent). Call once its page has gone, or it would 404 in place. */
export const forgetCrypt = (queryClient: QueryClient, cryptId: string) =>
  queryClient.removeQueries({ queryKey: cryptKey(cryptId) });

/** One crypt, or null when this user has no such crypt (the page then shows Next's not-found). */
export function useCrypt(cryptId: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: cryptKey(cryptId),
    // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/crypts/{cryptId}'), with a 404 mapped to null.
    queryFn: async (): Promise<CryptDetail | null> => {
      const [list] = await Promise.all([queryClient.ensureQueryData(cryptsQuery), fakeLatency(500)]);
      const crypt = list.find((c) => c.id === cryptId);
      return crypt ? { ...crypt, ...(cryptCounts[cryptId] ?? { wordCount: 0, readingCount: 0 }) } : null;
    },
  });
}

/** The latest AI notes in a crypt, newest first. */
export function useRecentNotes(cryptId: string) {
  return useQuery({
    queryKey: [...cryptKey(cryptId), 'recent'],
    // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/crypts/{cryptId}/recent') returning data.notes.
    queryFn: async (): Promise<RecentNote[]> => {
      await fakeLatency(500);
      return recentNotes[cryptId] ?? [];
    },
  });
}

/** Renames a crypt or marks it as done, in this crypt's cache and in the sidebar's list. */
export function useUpdateCrypt(cryptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    // FAKE: see docs/INTEGRATION.md. Becomes api.PATCH('/v1/crypts/{cryptId}', { body }).
    mutationFn: async (body: UpdateCryptBody) => body,
    onSuccess: async (body) => {
      queryClient.setQueryData<CryptDetail | null>(cryptKey(cryptId), (crypt) => crypt && { ...crypt, ...body });
      await updateCryptList(queryClient, (list) => patchCrypt(list, cryptId, body));
    },
  });
}

/** Deletes a crypt and drops it from the sidebar's list. */
export function useDeleteCrypt(cryptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    // FAKE: see docs/INTEGRATION.md. Becomes api.DELETE('/v1/crypts/{cryptId}').
    mutationFn: async () => undefined,
    onSuccess: () => updateCryptList(queryClient, (list) => removeCrypt(list, cryptId)),
  });
}
