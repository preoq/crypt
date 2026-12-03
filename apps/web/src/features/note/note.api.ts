import type { Annotation, Note, UpdateNoteBody } from '@crypt/contract';
import { mutationOptions, queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { cryptsQuery, noteKey } from '../../shared/crypts.api';
import { fakeLatency, notes } from '../../shared/fixtures';

/** One AI note, or null when this user has no such note in this crypt (the page then shows Next's not-found). */
export function noteQuery(queryClient: QueryClient, cryptId: string, noteId: string) {
  return queryOptions({
    queryKey: noteKey(cryptId, noteId),
    // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/crypts/{cryptId}/notes/{noteId}'), with a 404 mapped to null.
    queryFn: async (): Promise<Note | null> => {
      const [list] = await Promise.all([queryClient.ensureQueryData(cryptsQuery), fakeLatency(500)]);
      if (!list.some((crypt) => crypt.id === cryptId)) return null;
      return notes[cryptId]?.find((note) => note.id === noteId) ?? null;
    },
    // While fake, the cache holds this session's edits and S4's new notes: a refetch would drop them.
    staleTime: Infinity,
  });
}

export function useNote(cryptId: string, noteId: string) {
  return useQuery(noteQuery(useQueryClient(), cryptId, noteId));
}

/** The cached note, or an error: a mutation only runs on a note the page has loaded. */
function cachedNote(queryClient: QueryClient, cryptId: string, noteId: string) {
  const note = queryClient.getQueryData<Note | null>(noteKey(cryptId, noteId));
  if (!note) throw new Error('No such note');
  return note;
}

const setNote = (queryClient: QueryClient, cryptId: string, noteId: string, change: (note: Note) => Note) =>
  queryClient.setQueryData<Note | null>(noteKey(cryptId, noteId), (note) => note && change(note));

/** Saves the reader's edit of the title and body; the note is then marked edited. */
export function saveNoteMutation(queryClient: QueryClient, cryptId: string, noteId: string) {
  return mutationOptions({
    // FAKE: see docs/INTEGRATION.md. Becomes api.PATCH('/v1/crypts/{cryptId}/notes/{noteId}', { body }).
    mutationFn: async (body: UpdateNoteBody): Promise<Note> => {
      await fakeLatency(300);
      return { ...cachedNote(queryClient, cryptId, noteId), ...body, edited: true };
    },
    onSuccess: (note) => setNote(queryClient, cryptId, noteId, () => note),
  });
}

export function useSaveNote(cryptId: string, noteId: string) {
  return useMutation(saveNoteMutation(useQueryClient(), cryptId, noteId));
}

/**
 * Saves the private "My note" annotation. Its text goes to this endpoint's body only: never into a query or mutation
 * key, a URL or a log (CLAUDE.md product rule 1).
 */
export function saveAnnotationMutation(queryClient: QueryClient, cryptId: string, noteId: string) {
  return mutationOptions({
    // FAKE: see docs/INTEGRATION.md. Becomes api.PUT('/v1/crypts/{cryptId}/notes/{noteId}/annotation', { body: { body } }).
    mutationFn: async (body: string): Promise<Annotation> => ({
      id: cachedNote(queryClient, cryptId, noteId).annotation?.id ?? crypto.randomUUID(),
      body,
    }),
    onSuccess: (annotation) => setNote(queryClient, cryptId, noteId, (note) => ({ ...note, annotation })),
  });
}

export function useSaveAnnotation(cryptId: string, noteId: string) {
  return useMutation(saveAnnotationMutation(useQueryClient(), cryptId, noteId));
}

/** Dismisses an auto link: it leaves the Linked list and doesn't return. */
export function dismissLinkMutation(queryClient: QueryClient, cryptId: string, noteId: string) {
  return mutationOptions({
    // FAKE: see docs/INTEGRATION.md. Becomes api.POST('/v1/crypts/{cryptId}/notes/{noteId}/links/{linkId}/dismiss').
    mutationFn: async (linkId: string) => linkId,
    onSuccess: (linkId) =>
      setNote(queryClient, cryptId, noteId, (note) => ({ ...note, linked: note.linked.filter((item) => item.linkId !== linkId) })),
  });
}

export function useDismissLink(cryptId: string, noteId: string) {
  return useMutation(dismissLinkMutation(useQueryClient(), cryptId, noteId));
}
