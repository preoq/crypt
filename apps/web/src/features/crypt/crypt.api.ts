import type { AskErrorCode, AskResult, CryptDetail, RecentNote, UpdateCryptBody } from '@crypt/contract';
import { mutationOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { cryptsQuery, patchCrypt, removeCrypt, updateCryptList } from '../../shared/crypts.api';
import { answer, cryptCounts, fakeLatency, modelErrorMessage, recentNotes } from '../../shared/fixtures';

const cryptKey = (cryptId: string) => ['crypts', cryptId];
const recentKey = (cryptId: string) => [...cryptKey(cryptId), 'recent'];

/** Recent shows the latest three notes (PRD F5). */
const RECENT_LENGTH = 3;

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
    queryKey: recentKey(cryptId),
    // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/crypts/{cryptId}/recent') returning data.notes.
    queryFn: async (): Promise<RecentNote[]> => {
      await fakeLatency(500);
      return recentNotes[cryptId] ?? [];
    },
    // While fake, the cache holds this session's answers: a refetch would drop them.
    staleTime: Infinity,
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

/** Why an ask failed: the model didn't answer, or this month's asks are used up. The message is safe to show. */
export class AskError extends Error {
  constructor(
    readonly code: AskErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AskError';
  }
}

/** Any failure as an AskError; one the API didn't type (a dropped connection) reads as the model not answering. */
export const toAskError = (error: unknown) =>
  error instanceof AskError ? error : new AskError('model_error', 'The model didn’t answer. Nothing was saved.');

/** Asks about the book. A sourced answer is a new note: it counts in the crypt and the sidebar and leads Recent. */
export function askMutation(queryClient: QueryClient, cryptId: string) {
  return mutationOptions({
    // FAKE: see docs/INTEGRATION.md. Becomes api.POST('/v1/crypts/{cryptId}/ask', { body: { question } }), a 429 or
    // 502 thrown as AskError. The magic words below go with it.
    mutationFn: async (question: string): Promise<AskResult> => {
      await fakeLatency(900);
      if (question.startsWith('!unverified')) return { kind: 'unverified' };
      if (question.startsWith('!model-error')) throw new AskError('model_error', modelErrorMessage);
      if (question.startsWith('!limit')) throw new AskError('limit_reached', 'This month’s asks are used up.');
      const note = { ...answer.note, id: crypto.randomUUID(), question };
      return { kind: 'answer', note, furtherReading: answer.furtherReading };
    },
    onSuccess: async (result) => {
      if (result.kind !== 'answer') return;
      const { note } = result;
      // FAKE: the gloss (the body's first sentence) should come from the API, as in GET /recent.
      const gloss = note.body.split(/(?<=[.!?])\s/)[0] ?? note.body;
      queryClient.setQueryData<RecentNote[]>(
        recentKey(cryptId),
        (recent) => recent && [{ noteId: note.id, title: note.title, gloss }, ...recent].slice(0, RECENT_LENGTH),
      );
      queryClient.setQueryData<CryptDetail | null>(
        cryptKey(cryptId),
        (crypt) => crypt && { ...crypt, noteCount: crypt.noteCount + 1 },
      );
      await updateCryptList(queryClient, (list) => {
        const crypt = list.find((c) => c.id === cryptId);
        return crypt ? patchCrypt(list, cryptId, { noteCount: crypt.noteCount + 1 }) : list;
      });
    },
  });
}

export function useAsk(cryptId: string) {
  return useMutation(askMutation(useQueryClient(), cryptId));
}
