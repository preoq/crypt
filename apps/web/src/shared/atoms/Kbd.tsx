import type { ReactNode } from 'react';

/** Atom: a keyboard shortcut hint, pushed to the end of its row. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <span className="ml-auto border border-ink-quiet px-1 text-[10px] leading-4 tracking-[0.06em] whitespace-nowrap text-ink-quiet">
      {children}
    </span>
  );
}
