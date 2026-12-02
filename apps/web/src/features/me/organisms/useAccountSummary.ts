import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSignedInUser } from '../../../shared/me.api';
import { authClient } from '../../auth/authClient';

/** Loads the signed-in user (signed-out visitors go to /login) and exposes sign-out. */
export function useAccountSummary() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const signedIn = useSignedInUser();

  async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    router.replace('/login');
  }

  return { ...signedIn, signOut };
}
