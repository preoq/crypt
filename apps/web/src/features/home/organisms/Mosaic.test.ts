import { QueryClient } from '@tanstack/react-query';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cryptsQuery, removeCrypt, updateCryptList } from '../../../shared/crypts.api';
import { Mosaic } from './Mosaic';

const render = (crypts: Parameters<typeof Mosaic>[0]['crypts']) =>
  renderToStaticMarkup(createElement(Mosaic, { crypts, onNewCrypt: () => {} }));

async function loadedList() {
  vi.useFakeTimers();
  const client = new QueryClient();
  const loading = client.fetchQuery(cryptsQuery);
  await vi.advanceTimersByTimeAsync(500);
  return { client, list: await loading };
}

describe('Mosaic', () => {
  afterEach(() => vi.useRealTimers());

  it('links every crypt to its page in list order, named by title, author and note count', async () => {
    const { list } = await loadedList();
    const html = render(list);
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(hrefs).toEqual(list.map((crypt) => `/crypts/${crypt.id}`));
    expect(html).toContain('East of Eden');
    expect(html).toContain('John Steinbeck · 1952');
    expect(html).toContain('9 notes');
    expect(html).not.toContain('Add the book');
  });

  it('shows only the dashed add tile once every crypt is deleted', async () => {
    const { client, list } = await loadedList();
    for (const crypt of list) await updateCryptList(client, (current) => removeCrypt(current, crypt.id));
    const remaining = client.getQueryData(cryptsQuery.queryKey) ?? [];
    expect(remaining).toEqual([]);

    const html = render(remaining);
    expect(html).not.toContain('href=');
    expect(html).toMatch(/<button type="button"[^>]*border-dashed[^>]*>\+ Add the book you’re reading<\/button>/);
  });
});
