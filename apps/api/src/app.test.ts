import { AppError, NotFoundError, UpstreamFailedError, ValidationError } from '@crypt/contract';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app';
import { enabledProviders } from './auth';
import { errorHandler } from './middleware/error';

const user = { id: 'u1', name: 'Ada', email: 'ada@example.com' };
const WEB = 'http://localhost:3000';
const appFor = (resolved: typeof user | null) => createApp({ webOrigin: WEB, getUser: async () => resolved });

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await appFor(null).request('/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});

describe('GET /me', () => {
  it('returns the signed-in user', async () => {
    const res = await appFor(user).request('/me');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(user);
  });

  it('401s without a session, with the contract error shape', async () => {
    const res = await appFor(null).request('/me');
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: { code: 'UNAUTHORIZED', message: 'Not signed in' } });
  });

  it('scopes to the resolver: another user gets their own data, never the first', async () => {
    const other = { id: 'u2', name: 'Bo', email: 'bo@example.com' };
    expect(await (await appFor(other).request('/me')).json()).toEqual(other);
  });
});

describe('cors', () => {
  it('allows the web origin with credentials and nobody else', async () => {
    const ok = await appFor(null).request('/health', { headers: { Origin: WEB } });
    expect(ok.headers.get('access-control-allow-origin')).toBe(WEB);
    expect(ok.headers.get('access-control-allow-credentials')).toBe('true');
    const other = await appFor(null).request('/health', { headers: { Origin: 'https://evil.example' } });
    expect(other.headers.get('access-control-allow-origin')).not.toBe('https://evil.example');
  });
});

describe('error mapping', () => {
  const run = async (err: unknown) => {
    const { Hono } = await import('hono');
    const app = new Hono().get('/', () => {
      throw err;
    });
    app.onError(errorHandler);
    return app.request('/');
  };

  it('maps typed errors to HTTP codes', async () => {
    expect((await run(new NotFoundError('x'))).status).toBe(404);
    expect((await run(new ValidationError('bad'))).status).toBe(400);
    expect((await run(new UpstreamFailedError('x'))).status).toBe(502);
  });

  it('never leaks upstream messages or stack traces', async () => {
    const res = await run(new UpstreamFailedError('secret upstream body sk-123'));
    const text = JSON.stringify(await res.json());
    expect(text).not.toContain('sk-123');
    expect(text).not.toContain('stack');
  });

  it('turns unknown errors into a generic 500 and logs only the error name', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await run(new Error('db password is hunter2'));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain('hunter2');
    expect(spy.mock.calls.flat().join(' ')).not.toContain('hunter2');
    spy.mockRestore();
  });

  it('AppError subclasses carry their code', () => {
    expect(new NotFoundError('x')).toBeInstanceOf(AppError);
  });
});

describe('social providers', () => {
  it('are disabled when the client id is missing and enabled when set', () => {
    expect(enabledProviders({ GOOGLE_CLIENT_ID: undefined, GOOGLE_CLIENT_SECRET: 's', X_CLIENT_ID: undefined, X_CLIENT_SECRET: undefined })).toEqual({});
    const on = enabledProviders({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 's', X_CLIENT_ID: 'x', X_CLIENT_SECRET: 'y' });
    expect(Object.keys(on).sort()).toEqual(['google', 'twitter']);
  });
});

describe('api docs', () => {
  const withDocs = (docs: boolean) => createApp({ webOrigin: WEB, getUser: async () => null, docs });

  it('serves the OpenAPI document and the Scalar page when enabled', async () => {
    const spec = await withDocs(true).request('/openapi.json');
    expect(spec.status).toBe(200);
    expect(Object.keys(((await spec.json()) as { paths: object }).paths).sort()).toEqual(['/health', '/me']);
    const page = await withDocs(true).request('/docs');
    expect(page.status).toBe(200);
    expect(page.headers.get('content-type')).toContain('text/html');
  });

  it('404s both routes when disabled (production)', async () => {
    expect((await withDocs(false).request('/docs')).status).toBe(404);
    expect((await withDocs(false).request('/openapi.json')).status).toBe(404);
  });
});
