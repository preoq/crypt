import { useEffect, useRef } from 'react';

interface KeyEvent {
  key: string;
  /** The physical key ("KeyD"): Alt+D types "∂" on a Mac, so Alt shortcuts are read from the key, not the character. */
  code: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  target: EventTarget | null;
}

/** Where no shortcut fires: inside an open menu or dialog. */
const OVERLAY = '[role="dialog"], [role="alertdialog"], [role="menu"]';
/** Where single-key shortcuts don't fire, because the key is being typed. */
const FIELD = 'input, textarea, select, [contenteditable="true"]';

const inside = (target: EventTarget | null, selector: string) => {
  const closest = (target as { closest?: (selector: string) => unknown } | null)?.closest;
  return typeof closest === 'function' && Boolean(closest.call(target, selector));
};

/**
 * The shortcut an event stands for, or null: "mod+d" for ⌘D or Ctrl+D and "alt+d" for Alt+D (both work while
 * typing), or the single key in lower case ("n", "/") when no field has focus.
 */
export function shortcutKey({ key, code, metaKey, ctrlKey, altKey, target }: KeyEvent): string | null {
  if (inside(target, OVERLAY)) return null;
  if (metaKey || ctrlKey) return `mod+${key.toLowerCase()}`;
  if (altKey) return code.startsWith('Key') ? `alt+${code.slice(3).toLowerCase()}` : null;
  if (inside(target, FIELD)) return null;
  return key.toLowerCase();
}

/** Listens for shortcuts on `target`; returns the cleanup. `handlers` is read on each key, so it may change. */
export function listenForShortcuts(target: EventTarget, handlers: () => Record<string, () => void>) {
  function onKeyDown(event: Event) {
    // A key something else already handled (Radix closes a tooltip or popover on Esc and marks it so) is not a shortcut.
    if (event.defaultPrevented) return;
    const key = shortcutKey(event as KeyboardEvent);
    const handler = key === null ? undefined : handlers()[key];
    if (!handler) return;
    event.preventDefault();
    handler();
  }
  target.addEventListener('keydown', onKeyDown);
  return () => target.removeEventListener('keydown', onKeyDown);
}

/** Runs handlers for shortcuts (such as N, / and mod+d) anywhere on the page. */
export function useShortcuts(handlers: Record<string, () => void>) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => listenForShortcuts(document, () => latest.current), []);
}
