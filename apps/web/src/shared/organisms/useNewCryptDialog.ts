import { useRef, useState } from 'react';
import { useShortcuts } from '../useShortcuts';

/** The keys that open the new-crypt dialog from anywhere on the page. */
export const newCryptShortcuts = (open: () => void) => ({ n: open });

/** The new-crypt dialog's state for a page: opened by its + button or N, focus handed back to whatever had it. */
export function useNewCryptDialog() {
  const [open, setOpen] = useState(false);
  const openedFrom = useRef<HTMLElement | null>(null);

  function openDialog() {
    openedFrom.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }

  useShortcuts(newCryptShortcuts(openDialog));

  return { open, setOpen, openDialog, returnFocus: () => openedFrom.current };
}
