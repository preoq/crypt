import createClient from 'openapi-fetch';
import type { paths } from './generated/schema';

/** The only way apps/web talks to the API. Sends the session cookie on cross-origin requests. */
export function createApiClient(baseUrl: string) {
  return createClient<paths>({ baseUrl, credentials: 'include' });
}

export type ApiClient = ReturnType<typeof createApiClient>;
export type { paths };
