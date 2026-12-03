import type { Note } from '@crypt/contract';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cryptsQuery, noteKey } from '../../shared/crypts.api';
import { crypts, recentNotes } from '../../shared/fixtures';
import { askMutation } from '../crypt/crypt.api';
import { dismissLinkMutation, noteQuery, saveAnnotationMutation, saveNoteMutation } from './note.api';

/** A client with the crypt list loaded, as on any signed-in page. */
function loadedClient() {
  const client = new QueryClient();
  client.setQueryData(cryptsQuery.queryKey, crypts);
  return client;
}

/** Loads a note as the page does, through the 500 ms the fake takes. */
async function load(client: QueryClient, noteId: string, cryptId = 'eoe') {
  const pending = client.fetchQuery(noteQuery(client, cryptId, noteId));
  await vi.advanceTimersByTimeAsync(500);
  return pending;
}

/** Runs a mutation as the page does, through any latency the fake has. */
async function run<T, V>(client: QueryClient, options: ConstructorParameters<typeof MutationObserver<T, Error, V>>[1], variables: V) {
  const pending = new MutationObserver(client, options).mutate(variables);
  await vi.advanceTimersByTimeAsync(300);
  return pending;
}

const cached = (client: QueryClient, noteId = 'n3') => client.getQueryData<Note | null>(noteKey('eoe', noteId));

describe('the note query (fake)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('loads the prototype’s Timshel note, numbered 3, with its annotation and four links', async () => {
    const note = await load(loadedClient(), 'n3');
    expect(note).toMatchObject({ title: 'Timshel', type: 'WORD', number: 3, edited: false });
    expect(note?.annotation?.body).toBe('Lee seems to find this hopeful. Watch how Adam takes it.');
    expect(note?.linked.map((item) => item.title)).toEqual(['Lee', 'Bible translations', 'free will', 'Genesis']);
  });

  it('opens every note Recent links to', async () => {
    const client = loadedClient();
    for (const { noteId, title } of recentNotes.eoe ?? []) expect(await load(client, noteId)).toMatchObject({ title });
  });

  it('returns null (not found) for a note or crypt this user doesn’t have', async () => {
    const client = loadedClient();
    expect(await load(client, 'nope')).toBeNull();
    expect(await load(client, 'n3', 'dune')).toBeNull();
    expect(await load(client, 'n3', 'no-such-crypt')).toBeNull();
  });

  it('opens a note just saved by S4’s ask, numbered after the crypt’s other notes, with no annotation or links', async () => {
    const client = loadedClient();
    const pending = new MutationObserver(client, askMutation(client, 'eoe')).mutate('cain and abel in genesis');
    await vi.advanceTimersByTimeAsync(900);
    const result = await pending;
    if (result.kind !== 'answer') throw new Error('expected an answer');

    const note = await client.ensureQueryData(noteQuery(client, 'eoe', result.note.id));
    expect(note).toEqual({ ...result.note, cryptId: 'eoe', number: 10, edited: false, annotation: null, linked: [] });
  });
});

describe('note mutations (fake)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('saves an edit of the title and body, and marks the note edited', async () => {
    const client = loadedClient();
    await load(client, 'n3');
    await run(client, saveNoteMutation(client, 'eoe', 'n3'), { title: 'Timshel, again', body: 'Thou mayest.' });
    expect(cached(client)).toMatchObject({ title: 'Timshel, again', body: 'Thou mayest.', edited: true, number: 3 });
  });

  it('saves the annotation without putting its text in any key, or in the console', async () => {
    const client = loadedClient();
    await load(client, 'n3');
    const consoleCalls = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) => vi.spyOn(console, method));
    const text = 'Adam takes it as a burden.';

    await run(client, saveAnnotationMutation(client, 'eoe', 'n3'), text);

    expect(cached(client)?.annotation).toEqual({ id: 'a3', body: text });
    const keys = [
      ...client.getQueryCache().getAll().map((query) => query.queryKey),
      ...client.getMutationCache().getAll().map((mutation) => mutation.options.mutationKey),
    ];
    expect(JSON.stringify(keys)).not.toContain('burden');
    for (const spy of consoleCalls) expect(spy).not.toHaveBeenCalled();
  });

  it('dismisses a link: it leaves the Linked list and the others stay', async () => {
    const client = loadedClient();
    await load(client, 'n3');
    await run(client, dismissLinkMutation(client, 'eoe', 'n3'), 'l3-gen');
    expect(cached(client)?.linked.map((item) => item.linkId)).toEqual(['l3-lee', 'l3-bible', 'l3-fw']);
  });
});
