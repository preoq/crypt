import type { CreateCryptBody, Crypt } from '@crypt/contract';
import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { crypts, fakeLatency } from './fixtures';

/** The crypt list: the sidebar and home read it; every crypt mutation updates it. */
export const cryptsQuery = queryOptions({
  queryKey: ['crypts'],
  // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/crypts') returning data.crypts.
  queryFn: async (): Promise<Crypt[]> => {
    await fakeLatency(500);
    return crypts;
  },
  // While fake, the cached list is the session's only copy: a refetch would undo creates, renames and deletes.
  staleTime: Infinity,
});

export function useCrypts() {
  return useQuery(cryptsQuery);
}

/** One note's cache key, under its crypt (so forgetting a crypt forgets its notes). S4 seeds it; S6 reads it. */
export const noteKey = (cryptId: string, noteId: string) => ['crypts', cryptId, 'notes', noteId];

export const addCrypt = (list: Crypt[], crypt: Crypt) => [...list, crypt];
export const patchCrypt = (list: Crypt[], id: string, patch: Partial<Crypt>) =>
  list.map((crypt) => (crypt.id === id ? { ...crypt, ...patch } : crypt));
export const removeCrypt = (list: Crypt[], id: string) => list.filter((crypt) => crypt.id !== id);

/** Applies a change to the cached list, loading it first so a change made before it loaded isn't lost. */
export async function updateCryptList(queryClient: QueryClient, change: (list: Crypt[]) => Crypt[]) {
  await queryClient.ensureQueryData(cryptsQuery);
  queryClient.setQueryData(cryptsQuery.queryKey, (list = []) => change(list));
}

/** Creates a crypt and adds it to the cached crypt list. */
export function useCreateCrypt() {
  const queryClient = useQueryClient();
  return useMutation({
    // FAKE: see docs/INTEGRATION.md. Becomes api.POST('/v1/crypts', { body }); nothing persists across reloads.
    mutationFn: async (body: CreateCryptBody): Promise<Crypt> => ({
      id: crypto.randomUUID(),
      kind: 'book',
      ...body,
      cover: body.cover ?? 'rust',
      noteCount: 0,
      done: false,
    }),
    onSuccess: (crypt) => updateCryptList(queryClient, (list) => addCrypt(list, crypt)),
  });
}
