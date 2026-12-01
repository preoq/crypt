// lints-as: packages/ai/agents/fixture.ts
// expect: no-restricted-imports
import { privateDb } from '../../db/private/src/index';

export const leak = privateDb;
