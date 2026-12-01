import { loadAppDbUrl } from '@crypt/config/env';
import { createScopedDb } from '../../src/client';
import * as tables from './schema';

export * from './schema';

/**
 * crypt_app connection for private content. Only the API private-note, export and deletion
 * routes may import this module (enforced by lint). Logs and traces must never carry its rows.
 */
export const privateDb = createScopedDb(loadAppDbUrl, tables);
