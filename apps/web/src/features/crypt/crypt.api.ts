import type { AskErrorCode, AskResult, CryptDetail, LookupResult, Note, RecentNote, UpdateCryptBody } from '@crypt/contract';
import { mutationOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { cryptsQuery, noteKey, patchCrypt, removeCrypt, updateCryptList } from '../../shared/crypts.api';
import { answer, cryptCounts, dictionary, fakeLatency, modelErrorMessage, recentNotes } from '../../shared/fixtures';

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
      let number = 1;
      await updateCryptList(queryClient, (list) => {
        const crypt = list.find((c) => c.id === cryptId);
        number = (crypt?.noteCount ?? 0) + 1;
        return crypt ? patchCrypt(list, cryptId, { noteCount: number }) : list;
      });
      // FAKE: the note page (S6) opens this note from the cache; once GET /notes/{noteId} is real it fetches it, with
      // the number the API gives it.
      queryClient.setQueryData<Note>(noteKey(cryptId, note.id), {
        ...note,
        cryptId,
        number,
        edited: false,
        annotation: null,
        linked: [],
      });
    },
  });
}

export function useAsk(cryptId: string) {
  return useMutation(askMutation(useQueryClient(), cryptId));
}

// FAKE: the words saved by this session's lookups (headword to entry id), per client and crypt, so looking a word up
// again doesn't count it twice. The API knows this from the vocabulary table.
const savedWords = new WeakMap<QueryClient, Map<string, Map<string, string>>>();

function savedIn(queryClient: QueryClient, cryptId: string) {
  const byCrypt = savedWords.get(queryClient) ?? new Map<string, Map<string, string>>();
  savedWords.set(queryClient, byCrypt);
  const saved = byCrypt.get(cryptId) ?? new Map<string, string>();
  byCrypt.set(cryptId, saved);
  return saved;
}

/** Looks a word up. A found word is saved to the crypt's vocabulary, and the crypt's word count follows. */
export function lookupMutation(queryClient: QueryClient, cryptId: string) {
  return mutationOptions({
    // FAKE: see docs/INTEGRATION.md. Becomes api.POST('/v1/crypts/{cryptId}/lookup', { body: { word } }).
    mutationFn: async (word: string): Promise<LookupResult> => {
      await fakeLatency(150);
      const found = dictionary.find((entry) => entry.headword.toLowerCase() === word.trim().toLowerCase());
      if (!found) return { kind: 'not_found' };
      const saved = savedIn(queryClient, cryptId);
      const before =
        queryClient.getQueryData<CryptDetail | null>(cryptKey(cryptId))?.wordCount ?? cryptCounts[cryptId]?.wordCount ?? 0;
      const id = saved.get(found.headword);
      if (id) return { kind: 'entry', entry: { ...found, id, cryptId }, wordCount: before };
      const entry = { ...found, id: crypto.randomUUID(), cryptId };
      saved.set(found.headword, entry.id);
      return { kind: 'entry', entry, wordCount: before + 1 };
    },
    onSuccess: (result) => {
      if (result.kind !== 'entry') return;
      queryClient.setQueryData<CryptDetail | null>(cryptKey(cryptId), (crypt) => crypt && { ...crypt, wordCount: result.wordCount });
    },
  });
}

export function useLookup(cryptId: string) {
  return useMutation(lookupMutation(useQueryClient(), cryptId));
}
