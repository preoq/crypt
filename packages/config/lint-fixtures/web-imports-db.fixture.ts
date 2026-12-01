// lints-as: apps/web/src/fixture.ts
// expect: no-restricted-imports
import { appDb } from '@crypt/db/app';

export const leak = appDb;
