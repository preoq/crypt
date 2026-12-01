import { createAuthClient } from 'better-auth/react';
import { env } from '../env';

/**
 * Better Auth's own client for sign-up, sign-in and sign-out. These endpoints are owned by
 * Better Auth, not by packages/contract, so this is the one sanctioned non-contract call path.
 */
export const authClient = createAuthClient({
  baseURL: env.NEXT_PUBLIC_API_URL,
  fetchOptions: { credentials: 'include' },
});
