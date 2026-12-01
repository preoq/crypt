import { describe, expect, it } from 'vitest';
import {
  apiEnvSchema,
  loadApiEnv,
  loadWebEnv,
  loadWorkerEnv,
  webEnvSchema,
  workerEnvSchema,
} from '../env';

describe('env schemas', () => {
  it('worker schema does not contain DATABASE_URL_APP', () => {
    expect(Object.keys(workerEnvSchema.shape)).not.toContain('DATABASE_URL_APP');
    expect(Object.keys(apiEnvSchema.shape)).toContain('DATABASE_URL_APP');
  });

  it('worker loader never returns DATABASE_URL_APP even when it is set', () => {
    const env = loadWorkerEnv({ DATABASE_URL_APP: 'postgres://x', DATABASE_URL_AI: 'postgres://y' });
    expect(env).not.toHaveProperty('DATABASE_URL_APP');
    expect(env.DATABASE_URL_AI).toBe('postgres://y');
  });

  it('web schema holds public values only', () => {
    for (const key of Object.keys(webEnvSchema.shape)) expect(key).toMatch(/^NEXT_PUBLIC_/);
  });

  it('falls back to local defaults outside production', () => {
    const env = loadApiEnv({});
    expect(env.DATABASE_URL_APP).toContain('crypt_app');
    expect(loadWebEnv({}).NEXT_PUBLIC_API_URL).toBe('http://localhost:4000');
  });

  it('has no defaults in production and names the missing variables without values', () => {
    expect(() => loadApiEnv({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 's3cret' })).toThrow(
      /DATABASE_URL_APP/,
    );
    try {
      loadApiEnv({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 's3cret' });
    } catch (e) {
      expect(String(e)).not.toContain('s3cret');
    }
  });

  it('treats empty strings as unset', () => {
    const env = loadApiEnv({ GOOGLE_CLIENT_ID: '', X_CLIENT_ID: '' });
    expect(env.GOOGLE_CLIENT_ID).toBeUndefined();
  });
});
