import type { AskResult, CryptDetail, LookupResult, RecentNote } from '@crypt/contract';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cryptsQuery } from '../../shared/crypts.api';
import { crypts, recentNotes } from '../../shared/fixtures';
import { askMutation, AskError, lookupMutation } from './crypt.api';

const eden: CryptDetail = { ...crypts[0]!, wordCount: 10, readingCount: 4 };

/** A client with East of Eden's list, detail and Recent loaded, as on its page. */
function loadedClient() {
  const client = new QueryClient();
  client.setQueryData(cryptsQuery.queryKey, crypts);
  client.setQueryData(['crypts', 'eoe'], eden);
  client.setQueryData(['crypts', 'eoe', 'recent'], recentNotes.eoe);
  return client;
}

/** Runs the ask mutation as the page does, through the 900 ms the fake takes. */
async function ask(client: QueryClient, question: string) {
  const observer = new MutationObserver(client, askMutation(client, 'eoe'));
  const pending = observer.mutate(question).then(
    (result): AskResult | AskError => result,
    (error: AskError) => error,
  );
  await vi.advanceTimersByTimeAsync(900);
  return pending;
}

const counts = (client: QueryClient) => ({
  list: client.getQueryData(cryptsQuery.queryKey)?.find((c) => c.id === 'eoe')?.noteCount,
  detail: client.getQueryData<CryptDetail>(['crypts', 'eoe'])?.noteCount,
  recent: client.getQueryData<RecentNote[]>(['crypts', 'eoe', 'recent'])?.map((note) => note.noteId),
});

describe('askMutation (fake)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('answers an ordinary question with a sourced note, counts it, and puts it first in Recent', async () => {
    const client = loadedClient();
    const result = await ask(client, 'cain and abel in genesis');

    expect(result).toMatchObject({ kind: 'answer', note: { question: 'cain and abel in genesis', title: 'Cain and Abel' } });
    if (!('kind' in result) || result.kind !== 'answer') throw new Error('expected an answer');
    expect(result.note.sources.length).toBeGreaterThan(0);
    expect(result.furtherReading.length).toBeLessThanOrEqual(2);

    const after = counts(client);
    expect(after.list).toBe(10);
    expect(after.detail).toBe(10);
    expect(after.recent).toEqual([result.note.id, 'n3', 'n1']);
    expect(client.getQueryData<RecentNote[]>(['crypts', 'eoe', 'recent'])?.[0]).toEqual({
      noteId: result.note.id,
      title: 'Cain and Abel',
      gloss: 'Adam and Eve’s first two sons.',
    });
  });

  it('counts only East of Eden', async () => {
    const client = loadedClient();
    await ask(client, 'who is Lee');
    expect(client.getQueryData(cryptsQuery.queryKey)?.find((c) => c.id === 'dune')?.noteCount).toBe(14);
  });

  it('returns unverified for "!unverified", with no answer text, and changes no counts', async () => {
    const client = loadedClient();
    const before = counts(client);
    expect(await ask(client, '!unverified who wrote it')).toEqual({ kind: 'unverified' });
    expect(counts(client)).toEqual(before);
  });

  it('fails with model_error for "!model-error" and changes no counts', async () => {
    const client = loadedClient();
    const before = counts(client);
    const error = await ask(client, '!model-error');
    expect(error).toBeInstanceOf(AskError);
    expect(error).toMatchObject({ code: 'model_error' });
    expect(counts(client)).toEqual(before);
  });

  it('fails with limit_reached for "!limit" and changes no counts', async () => {
    const client = loadedClient();
    const before = counts(client);
    expect(await ask(client, '!limit')).toMatchObject({ code: 'limit_reached' });
    expect(counts(client)).toEqual(before);
  });
});

/** Runs the lookup mutation as the page does, through the 150 ms the fake takes. */
async function lookUp(client: QueryClient, word: string, cryptId = 'eoe') {
  const observer = new MutationObserver(client, lookupMutation(client, cryptId));
  const pending = observer.mutate(word);
  await vi.advanceTimersByTimeAsync(150);
  return pending;
}

const wordCount = (client: QueryClient, cryptId = 'eoe') => client.getQueryData<CryptDetail>(['crypts', cryptId])?.wordCount;

describe('lookupMutation (fake)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('finds "querulous", ignoring case, saves it, and counts it: 10 words become 11', async () => {
    const client = loadedClient();
    const result = await lookUp(client, '  Querulous ');
    expect(result).toMatchObject({
      kind: 'entry',
      entry: { headword: 'querulous', partOfSpeech: 'adjective', pronunciation: 'KWER-uh-lus', cryptId: 'eoe' },
      wordCount: 11,
    });
    expect(wordCount(client)).toBe(11);
  });

  it('doesn’t count a word looked up again, and returns the same saved entry', async () => {
    const client = loadedClient();
    const first = await lookUp(client, 'querulous');
    const again: LookupResult = await lookUp(client, 'QUERULOUS');
    expect(again).toMatchObject({ kind: 'entry', wordCount: 11 });
    if (first.kind !== 'entry' || again.kind !== 'entry') throw new Error('expected entries');
    expect(again.entry.id).toBe(first.entry.id);
    expect(wordCount(client)).toBe(11);
    expect(await lookUp(client, 'wanton')).toMatchObject({ kind: 'entry', wordCount: 12 });
  });

  it('returns not found for an unknown word, and changes no count', async () => {
    const client = loadedClient();
    expect(await lookUp(client, 'xyz')).toEqual({ kind: 'not_found' });
    expect(wordCount(client)).toBe(10);
  });

  it('counts words per crypt', async () => {
    const client = loadedClient();
    client.setQueryData(['crypts', 'dune'], { ...crypts[1]!, wordCount: 6, readingCount: 0 });
    await lookUp(client, 'querulous');
    expect(await lookUp(client, 'querulous', 'dune')).toMatchObject({ kind: 'entry', wordCount: 7 });
    expect(wordCount(client)).toBe(11);
  });
});
