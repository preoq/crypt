import { useEffect, useRef } from 'react';

interface KeyEvent {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  target: EventTarget | null;
}

/** Where a single-key shortcut must not fire: while typing, or inside an open menu or dialog. */
const BUSY = 'input, textarea, select, [contenteditable="true"], [role="dialog"], [role="alertdialog"], [role="menu"]';

/** The single-key shortcut an event stands for (lower case), or null when it isn't one. */
export function shortcutKey({ key, metaKey, ctrlKey, altKey, target }: KeyEvent): string | null {
  if (metaKey || ctrlKey || altKey) return null;
  const closest = (target as { closest?: (selector: string) => unknown } | null)?.closest;
  if (typeof closest === 'function' && closest.call(target, BUSY)) return null;
  return key.toLowerCase();
}

/** Listens for single-key shortcuts on `target`; returns the cleanup. `handlers` is read on each key, so it may change. */
export function listenForShortcuts(target: EventTarget, handlers: () => Record<string, () => void>) {
  function onKeyDown(event: Event) {
    const key = shortcutKey(event as KeyboardEvent);
    const handler = key === null ? undefined : handlers()[key];
    if (!handler) return;
    event.preventDefault();
    handler();
  }
  target.addEventListener('keydown', onKeyDown);
  return () => target.removeEventListener('keydown', onKeyDown);
}

/** Runs handlers for single-key shortcuts (such as N and /) anywhere on the page. */
export function useShortcuts(handlers: Record<string, () => void>) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => listenForShortcuts(document, () => latest.current), []);
}
