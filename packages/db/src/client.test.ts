import { describe, expect, it, vi } from 'vitest';
import { createScopedDb } from './client';

describe('createScopedDb', () => {
  it('does not read its URL until first use', () => {
    const getUrl = vi.fn(() => 'postgres://u:p@localhost:5432/x');
    createScopedDb(getUrl, {});
    expect(getUrl).not.toHaveBeenCalled();
  });

  it('refuses to run a scoped transaction without a user id', async () => {
    const scoped = createScopedDb(() => 'postgres://u:p@localhost:5432/x', {});
    await expect(scoped.withUser('', async () => 1)).rejects.toThrow(/userId/);
  });
});
