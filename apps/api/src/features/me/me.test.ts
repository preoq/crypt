import { describe, expect, it } from 'vitest';
import { createApp } from '../../app';
import type { User, UserRepository } from './me.repository';

const ada: User = { id: 'u1', name: 'Ada', email: 'ada@example.com' };
const bo: User = { id: 'u2', name: 'Bo', email: 'bo@example.com' };
const users: UserRepository = { findById: async (id) => [ada, bo].find((u) => u.id === id) ?? null };
const appFor = (userId: string | null) =>
  createApp({ webOrigin: 'http://localhost:3000', users, session: async () => (userId ? { userId } : null) });

describe('GET /v1/me', () => {
  it('returns the signed-in user', async () => {
    const res = await appFor('u1').request('/v1/me');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(ada);
  });

  it('401s without a session, with the contract error shape', async () => {
    const res = await appFor(null).request('/v1/me');
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: { code: 'UNAUTHORIZED', message: 'Not signed in' } });
  });

  it("returns each user's own data, never another's", async () => {
    expect(await (await appFor('u2').request('/v1/me')).json()).toEqual(bo);
  });

  it('404s when the session points at a missing user', async () => {
    expect((await appFor('gone').request('/v1/me')).status).toBe(404);
  });
});
