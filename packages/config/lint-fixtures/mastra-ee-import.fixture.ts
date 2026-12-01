// lints-as: packages/ai/src/fixture.ts
// expect: no-restricted-imports
import { thing } from '@mastra/core/ee/thing';

export const leak = thing;
