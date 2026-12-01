import type { ApiEnv } from '@crypt/config/env';
import { Mastra } from '@mastra/core';
import { PostgresStore } from '@mastra/pg';

/**
 * The Mastra instance. Storage (threads, workflow snapshots, ...) lives in our Postgres,
 * in the agent schema, over the crypt_ai connection. No agents are registered yet.
 */
export function createMastra(env: Pick<ApiEnv, 'DATABASE_URL_AI'>) {
  const storage = new PostgresStore({
    id: 'crypt-mastra-storage',
    connectionString: env.DATABASE_URL_AI,
    schemaName: 'agent',
  });
  const mastra = new Mastra({ storage });
  return { mastra, storage };
}
