import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createApiClient } from './client';
import { healthResponseSchema } from './health';
import { meResponseSchema } from './me';
import { buildOpenApiDocument } from './openapi';

describe('contract', () => {
  it('validates the health and me responses', () => {
    expect(healthResponseSchema.parse({ status: 'ok' })).toEqual({ status: 'ok' });
    expect(() => meResponseSchema.parse({ id: '1', name: 'A', email: 'not-an-email' })).toThrow();
  });

  it('documents GET /health and GET /me', () => {
    const doc = buildOpenApiDocument();
    expect(Object.keys(doc.paths ?? {}).sort()).toEqual(['/health', '/me']);
  });

  it('committed openapi.json is current (run pnpm contract:gen)', () => {
    const committed = JSON.parse(readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));
    expect(committed).toEqual(JSON.parse(JSON.stringify(buildOpenApiDocument())));
  });

  it('builds a typed client', () => {
    expect(typeof createApiClient('http://localhost:4000').GET).toBe('function');
  });
});
