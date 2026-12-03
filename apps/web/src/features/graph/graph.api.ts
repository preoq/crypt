import type { CryptGraph } from '@crypt/contract';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { cryptsQuery } from '../../shared/crypts.api';
import { edenGraph, fakeLatency, sparseGraph } from '../../shared/fixtures';

/** A crypt's graph (S9), or null when this user has no such crypt (the page then shows Next's not-found). */
export function useCryptGraph(cryptId: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ['crypts', cryptId, 'graph'],
    // FAKE: see docs/INTEGRATION.md. Becomes api.GET('/v1/crypts/{cryptId}/graph'), with a 404 mapped to null.
    queryFn: async (): Promise<CryptGraph | null> => {
      const [list] = await Promise.all([queryClient.ensureQueryData(cryptsQuery), fakeLatency(500)]);
      const crypt = list.find((c) => c.id === cryptId);
      if (!crypt) return null;
      // The centre follows the crypt's title, so a rename this session shows here too.
      return cryptId === 'eoe' ? { ...edenGraph, center: crypt.title } : sparseGraph(cryptId, crypt.title);
    },
  });
}
