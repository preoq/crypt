import type { CreateCryptBody, Crypt } from '@crypt/contract';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const CRYPTS_QUERY_KEY = ['crypts'];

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
    }),
    onSuccess: (crypt) => queryClient.setQueryData<Crypt[]>(CRYPTS_QUERY_KEY, (crypts = []) => [...crypts, crypt]),
  });
}
