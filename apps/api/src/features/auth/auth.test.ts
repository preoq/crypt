import { describe, expect, it } from 'vitest';
import { enabledProviders } from './auth';

describe('enabledProviders', () => {
  it('is empty when client ids are missing and lists google and twitter when set', () => {
    expect(enabledProviders({ GOOGLE_CLIENT_ID: undefined, GOOGLE_CLIENT_SECRET: 's', X_CLIENT_ID: undefined, X_CLIENT_SECRET: undefined })).toEqual({});
    const on = enabledProviders({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 's', X_CLIENT_ID: 'x', X_CLIENT_SECRET: 'y' });
    expect(Object.keys(on).sort()).toEqual(['google', 'twitter']);
  });
});
