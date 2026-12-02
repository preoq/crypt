import { describe, expect, it, vi } from 'vitest';
import { newCryptShortcuts } from './organisms/useNewCryptDialog';
import { listenForShortcuts, shortcutKey } from './useShortcuts';

/** A target inside a text field, inside a menu or dialog, or on the page. */
const target = (where: 'field' | 'overlay' | 'page') =>
  ({
    closest: (selector: string) =>
      (where === 'field' && selector.includes('input')) || (where === 'overlay' && selector.includes('dialog')) ? {} : null,
  }) as unknown as EventTarget;

const press = (key: string, extra: Partial<Parameters<typeof shortcutKey>[0]> = {}) =>
  shortcutKey({ key, code: '', metaKey: false, ctrlKey: false, altKey: false, target: target('page'), ...extra });

describe('shortcutKey', () => {
  it('reads N (either case) and / on the page', () => {
    expect(press('n')).toBe('n');
    expect(press('N')).toBe('n');
    expect(press('/')).toBe('/');
  });

  it('reads ⌘ and Ctrl as "mod", so ⌘N never counts as N', () => {
    expect(press('k', { metaKey: true })).toBe('mod+k');
    expect(press('n', { ctrlKey: true })).toBe('mod+n');
  });

  it('reads Alt from the physical key, since Alt+D types "∂" on a Mac', () => {
    expect(press('∂', { altKey: true, code: 'KeyD' })).toBe('alt+d');
    expect(press('–', { altKey: true, code: 'Minus' })).toBeNull();
  });

  it('ignores single keys typed into a field, but not ⌘D or Alt+D', () => {
    expect(press('n', { target: target('field') })).toBeNull();
    expect(press('d', { metaKey: true, target: target('field') })).toBe('mod+d');
    expect(press('∂', { altKey: true, code: 'KeyD', target: target('field') })).toBe('alt+d');
  });

  it('ignores every key pressed inside a menu or dialog', () => {
    expect(press('n', { target: target('overlay') })).toBeNull();
    expect(press('d', { metaKey: true, target: target('overlay') })).toBeNull();
  });
});

/** A keydown as the document would see it. */
function keydown(key: string, extra: Record<string, unknown> = {}) {
  return Object.assign(new Event('keydown', { cancelable: true }), { key, code: '', metaKey: false, ctrlKey: false, altKey: false, ...extra });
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
