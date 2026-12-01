// lints-as: apps/api/src/routes/private-notes.ts
// expect: none
import { privateDb } from '@crypt/db/private';

export const allowed = privateDb;
