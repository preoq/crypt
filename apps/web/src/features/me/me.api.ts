import type { ApiClient } from '@crypt/contract/client';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../shared/api';

export class NotSignedInError extends Error {
  constructor() {
    super('Not signed in');
    this.name = 'NotSignedInError';
  }
}

export async function fetchMe(client: Pick<ApiClient, 'GET'>) {
  const { data, response } = await client.GET('/v1/me');
  if (response.status === 401) throw new NotSignedInError();
  if (!data) throw new Error('Could not load your account');
  return data;
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => fetchMe(api),
    retry: (count, error) => !(error instanceof NotSignedInError) && count < 2,
  });
}
