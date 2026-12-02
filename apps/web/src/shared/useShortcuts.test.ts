import { describe, expect, it, vi } from 'vitest';
import { newCryptShortcuts } from './organisms/useNewCryptDialog';
import { listenForShortcuts, shortcutKey } from './useShortcuts';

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

/** A keydown as the document would see it. */
function keydown(key: string, extra: Record<string, unknown> = {}) {
  return Object.assign(new Event('keydown', { cancelable: true }), { key, metaKey: false, ctrlKey: false, altKey: false, ...extra });
}

describe('the N shortcut (Home and the crypt shell share it)', () => {
  it('opens the new-crypt dialog on N or n, and stops the key from typing', () => {
    const page = new EventTarget();
    const open = vi.fn();
    listenForShortcuts(page, () => newCryptShortcuts(open));
    const press = keydown('N');
    page.dispatchEvent(press);
    page.dispatchEvent(keydown('n'));
    expect(open).toHaveBeenCalledTimes(2);
    expect(press.defaultPrevented).toBe(true);
  });

  it('does nothing with a modifier, or for keys it does not bind', () => {
    const page = new EventTarget();
    const open = vi.fn();
    listenForShortcuts(page, () => newCryptShortcuts(open));
    const other = keydown('k');
    page.dispatchEvent(keydown('n', { metaKey: true }));
    page.dispatchEvent(other);
    expect(open).not.toHaveBeenCalled();
    expect(other.defaultPrevented).toBe(false);
  });

  it('stops listening once cleaned up', () => {
    const page = new EventTarget();
    const open = vi.fn();
    listenForShortcuts(page, () => newCryptShortcuts(open))();
    page.dispatchEvent(keydown('n'));
    expect(open).not.toHaveBeenCalled();
  });
});
