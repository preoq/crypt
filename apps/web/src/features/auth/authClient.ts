import { createAuthClient } from 'better-auth/react';
import { API_URL } from '../../shared/api';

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
