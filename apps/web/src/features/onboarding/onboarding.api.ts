import type { AiChoice, TestKeyBody, TestKeyResponse, UpdateMeBody } from '@crypt/contract';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fakeLatency, testedKeyModel } from '../../shared/fixtures';
import { ME_QUERY_KEY, type fetchMe } from '../../shared/me.api';

type Me = Awaited<ReturnType<typeof fetchMe>>;

/** Saves the name or custom instructions and updates the cached user. */
export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({
    // FAKE: see docs/INTEGRATION.md. Becomes api.PATCH('/v1/me', { body }).
    mutationFn: async (body: UpdateMeBody) => body,
    onSuccess: ({ name }) => {
      if (name !== undefined) queryClient.setQueryData<Me>(ME_QUERY_KEY, (me) => me && { ...me, name });
    },
  });
}

/** Saves Crypt Cloud or an own key. gcTime 0 so the key does not linger in the mutation cache. */
export function useSaveAiChoice() {
  return useMutation({
    // FAKE: see docs/INTEGRATION.md. Becomes api.PUT('/v1/me/ai', { body }).
    mutationFn: async (_body: AiChoice) => undefined,
    gcTime: 0,
  });
}

/** Asks the provider whether a key works. gcTime 0 so the key does not linger in the mutation cache. */
export function useTestKey() {
  return useMutation({
    // FAKE: see docs/INTEGRATION.md. Becomes api.POST('/v1/me/ai/test', { body }). Any key not starting "sk-" fails.
    mutationFn: async ({ key }: TestKeyBody): Promise<TestKeyResponse> => {
      await fakeLatency(800);
      const valid = key.startsWith('sk-');
      return { valid, model: valid ? testedKeyModel : null };
    },
    gcTime: 0,
  });
}
