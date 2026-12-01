// lints-as: packages/ai/src/fixture.ts
// expect: no-restricted-imports
import { privateDb } from '@crypt/db/private';

export const leak = privateDb;
