import { createApiClient } from '@crypt/contract/client';

// Literal process.env.NEXT_PUBLIC_* read so Next can inline it into the bundle.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

/** The generated, typed API client. apps/web never hand-writes a fetch to the API. */
export const api = createApiClient(API_URL);
