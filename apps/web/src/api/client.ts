import { createApiClient } from '@crypt/contract/client';
import { env } from '../env';

/** The generated API client. apps/web never hand-writes a fetch to the API. */
export const api = createApiClient(env.NEXT_PUBLIC_API_URL);
