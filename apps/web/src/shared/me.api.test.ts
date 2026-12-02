import { describe, expect, it } from 'vitest';
import { fetchMe, NotSignedInError } from './me.api';

const fake = (status: number, data?: unknown) =>
  ({ GET: async () => ({ data, response: { status } }) }) as unknown as Parameters<typeof fetchMe>[0];

describe('fetchMe', () => {
  it('returns the user on success', async () => {
    const me = { id: '1', name: 'Ada', email: 'ada@example.com' };
    await expect(fetchMe(fake(200, me))).resolves.toEqual(me);
  });

  it('throws NotSignedInError on 401 so the page can redirect', async () => {
    await expect(fetchMe(fake(401))).rejects.toBeInstanceOf(NotSignedInError);
  });

  it('throws a generic error on other failures', async () => {
    await expect(fetchMe(fake(500))).rejects.toThrow(/Could not load/);
  });
});
