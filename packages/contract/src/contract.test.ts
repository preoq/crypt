import { describe, expect, it } from 'vitest';
import { askResultSchema } from './crypt';
import { meResponseSchema } from './me';
import { buildOpenApiDocument } from './openapi';

describe('contract', () => {
  it('rejects a malformed me response', () => {
    expect(() => meResponseSchema.parse({ id: '1', name: 'A', email: 'not-an-email' })).toThrow();
  });

  it('keeps answer text out of an unverified result, and never lets an answer go without a source', () => {
    expect(() => askResultSchema.parse({ kind: 'unverified', body: 'A guess.' })).toThrow();
    const note = { id: 'n', question: 'q', title: 'T', type: 'IDEA', body: 'B.', sources: [] };
    expect(() => askResultSchema.parse({ kind: 'answer', note, furtherReading: [] })).toThrow();
  });

  it('versions every path under /v1', () => {
    const paths = Object.keys(buildOpenApiDocument().paths ?? {}).sort();
    expect(paths).toEqual(['/v1/books', '/v1/crypts', '/v1/crypts/{cryptId}', '/v1/crypts/{cryptId}/ask', '/v1/crypts/{cryptId}/recent', '/v1/health', '/v1/me', '/v1/me/ai', '/v1/me/ai/test']);
  });
});
