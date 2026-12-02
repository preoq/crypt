import type { Book } from '@crypt/contract';
import { useQuery } from '@tanstack/react-query';
import { books, fakeLatency } from './fixtures';

/** Books whose title matches the query; disabled while the query is empty. */
export function useBookSearch(query: string) {
  return useQuery({
    queryKey: ['books', query.toLowerCase()],
    // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/books', { params: { query: { q } } }).
    queryFn: async (): Promise<Book[]> => {
      await fakeLatency(400);
      return books.filter((book) => book.title.toLowerCase().includes(query.toLowerCase()));
    },
    enabled: query !== '',
  });
}
