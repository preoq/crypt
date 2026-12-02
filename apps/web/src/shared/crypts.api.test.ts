import type { Crypt } from '@crypt/contract';
import { QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addCrypt, cryptsQuery, patchCrypt, removeCrypt, updateCryptList } from './crypts.api';

const crypt = (id: string, title = id): Crypt => ({
  id,
  title,
  author: null,
  year: null,
  kind: 'book',
  cover: 'rust',
  noteCount: 0,
  done: false,
});

describe('crypt list updates', () => {
  const list = [crypt('a'), crypt('b')];

  it('adds a crypt at the end', () => {
    expect(addCrypt(list, crypt('c')).map((c) => c.id)).toEqual(['a', 'b', 'c']);
  });

  it('renames or marks done only the matching crypt, without mutating the list', () => {
    const next = patchCrypt(list, 'b', { title: 'Dune', done: true });
    expect(next[1]).toMatchObject({ id: 'b', title: 'Dune', done: true });
    expect(next[0]).toBe(list[0]);
    expect(list[1]?.title).toBe('b');
  });

  it('removes a deleted crypt', () => {
    expect(removeCrypt(list, 'a').map((c) => c.id)).toEqual(['b']);
  });
});

describe('updateCryptList', () => {
  afterEach(() => vi.useRealTimers());

  it('applies the change to the cached list', async () => {
    const client = new QueryClient();
    client.setQueryData(cryptsQuery.queryKey, [crypt('a')]);
    await updateCryptList(client, (current) => patchCrypt(current, 'a', { title: 'Renamed' }));
    expect(client.getQueryData(cryptsQuery.queryKey)?.[0]?.title).toBe('Renamed');
  });

  it('loads the list first, so a crypt created before the sidebar loaded is not lost', async () => {
    vi.useFakeTimers();
    const client = new QueryClient();
    const done = updateCryptList(client, (current) => addCrypt(current, crypt('new')));
    await vi.advanceTimersByTimeAsync(600);
    await done;
    const ids = client.getQueryData(cryptsQuery.queryKey)?.map((c) => c.id) ?? [];
    expect(ids.at(-1)).toBe('new');
    expect(ids.length).toBeGreaterThan(1);
  });
});
