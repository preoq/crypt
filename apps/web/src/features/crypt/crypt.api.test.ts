import type { AskResult, CryptDetail, RecentNote } from '@crypt/contract';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cryptsQuery } from '../../shared/crypts.api';
import { crypts, recentNotes } from '../../shared/fixtures';
import { askMutation, AskError } from './crypt.api';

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
