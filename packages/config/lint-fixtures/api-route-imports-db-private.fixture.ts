// lints-as: apps/api/src/routes/notes.ts
// expect: no-restricted-imports
import { privateDb } from '@crypt/db/private';

export const leak = privateDb;
