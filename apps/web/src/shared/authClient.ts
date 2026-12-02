import { useQueryClient } from '@tanstack/react-query';
import { createAuthClient } from 'better-auth/react';
import { useRouter } from 'next/navigation';
import { API_URL } from './api';

/**
 * Better Auth's own client for sign-up, sign-in and sign-out. Those endpoints are owned by
 * Better Auth, not by packages/contract, so this is the one sanctioned non-contract call path.
 * basePath must match AUTH_BASE_PATH in apps/api/src/features/auth/auth.ts.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  basePath: '/v1/auth',
  fetchOptions: { credentials: 'include' },
});

/** Signs out, drops every cached query, and goes to /login. */
export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    router.replace('/login');
  };
}
