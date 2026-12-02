import type { ApiClient } from '@crypt/contract/client';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { api } from './api';

export const ME_QUERY_KEY = ['me'];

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
    queryKey: ME_QUERY_KEY,
    queryFn: () => fetchMe(api),
    retry: (count, error) => !(error instanceof NotSignedInError) && count < 2,
  });
}

/** The sign-in check for signed-in pages: loads the user and sends signed-out visitors to /login. */
export function useSignedInUser() {
  const router = useRouter();
  const { data, error, isPending } = useMe();
  const signedOut = error instanceof NotSignedInError;

  useEffect(() => {
    if (signedOut) router.replace('/login');
  }, [signedOut, router]);

  return { user: data, loading: isPending || signedOut, failed: Boolean(error) && !signedOut };
}
