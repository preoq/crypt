import { describe, expect, it } from 'vitest';
import { shortcutKey } from './useShortcuts';

const inside = (busy: boolean) => ({ closest: () => (busy ? {} : null) });
const press = (key: string, extra: Partial<Parameters<typeof shortcutKey>[0]> = {}) =>
  shortcutKey({ key, metaKey: false, ctrlKey: false, altKey: false, target: inside(false) as unknown as EventTarget, ...extra });

describe('shortcutKey', () => {
  it('reads N (either case) and / on the page', () => {
    expect(press('n')).toBe('n');
    expect(press('N')).toBe('n');
    expect(press('/')).toBe('/');
  });

  it('ignores keys with a modifier, so ⌘K, ⌘O and ⌘D stay free', () => {
    expect(press('k', { metaKey: true })).toBeNull();
    expect(press('n', { ctrlKey: true })).toBeNull();
    expect(press('d', { altKey: true })).toBeNull();
  });

  it('ignores keys typed into a field or pressed inside a menu or dialog', () => {
    expect(press('n', { target: inside(true) as unknown as EventTarget })).toBeNull();
  });
});
