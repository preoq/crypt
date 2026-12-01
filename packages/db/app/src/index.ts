import { loadAiDbUrl, loadAppDbUrl } from '@crypt/config/env';
import { createScopedDb } from '../../src/client';
import * as appTables from './schema/app';
import * as authTables from './schema/auth';

export * from './schema';

/** crypt_app: normal CRUD (and Better Auth). Never reachable from agent flows. */
export const appDb = createScopedDb(loadAppDbUrl, { ...appTables, ...authTables });

/** crypt_ai: AI-readable side only (app + agent schemas). Used inside agent flows and the worker. */
export const aiDb = createScopedDb(loadAiDbUrl, { ...appTables });
