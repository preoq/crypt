import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { authClient } from '../../auth/authClient';
import { NotSignedInError, useMe } from '../me.api';

/** Loads the signed-in user, sends signed-out visitors to /login, and exposes sign-out. */
export function useAccountSummary() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, error, isPending } = useMe();
  const signedOut = error instanceof NotSignedInError;

  useEffect(() => {
    if (signedOut) router.replace('/login');
  }, [signedOut, router]);

  async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    router.replace('/login');
  }

  return { user: data, loading: isPending || signedOut, failed: Boolean(error) && !signedOut, signOut };
}
