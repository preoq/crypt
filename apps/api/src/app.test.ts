import { buildOpenApiDocument } from '@crypt/contract';
import { Hono } from 'hono';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app';
import { errorHandler, NotFoundError, ValidationError } from './core/errors';

const WEB = 'http://localhost:3000';
const appWith = (docs = false) =>
  createApp({ webOrigin: WEB, session: async () => null, users: { findById: async () => null }, docs });

describe('GET /v1/health', () => {
  it('returns ok', async () => {
    const res = await appWith().request('/v1/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});

describe('cors', () => {
  it('allows the web origin with credentials and nobody else', async () => {
    const ok = await appWith().request('/v1/health', { headers: { Origin: WEB } });
    expect(ok.headers.get('access-control-allow-origin')).toBe(WEB);
    expect(ok.headers.get('access-control-allow-credentials')).toBe('true');
    const other = await appWith().request('/v1/health', { headers: { Origin: 'https://evil.example' } });
    expect(other.headers.get('access-control-allow-origin')).not.toBe('https://evil.example');
  });
});

describe('error handler', () => {
  const run = (err: unknown) => {
    const app = new Hono().get('/', () => {
      throw err;
    });
    app.onError(errorHandler);
    return app.request('/');
  };

  it('maps typed errors to HTTP codes', async () => {
    expect((await run(new NotFoundError('x'))).status).toBe(404);
    expect((await run(new ValidationError('bad'))).status).toBe(400);
  });

  it('turns unknown errors into a generic 500 and logs only the error name', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await run(new Error('db password is hunter2'));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain('hunter2');
    expect(spy.mock.calls.flat().join(' ')).not.toContain('hunter2');
    spy.mockRestore();
  });
});

describe('api docs', () => {
  it('serves the OpenAPI document and Scalar page when enabled', async () => {
    const spec = await appWith(true).request('/openapi.json');
    expect(Object.keys(((await spec.json()) as { paths: object }).paths)).toEqual(
      Object.keys(buildOpenApiDocument().paths ?? {}),
    );
    expect((await appWith(true).request('/docs')).status).toBe(200);
  });

  it('404s both routes when disabled (production)', async () => {
    expect((await appWith(false).request('/docs')).status).toBe(404);
    expect((await appWith(false).request('/openapi.json')).status).toBe(404);
  });
});
