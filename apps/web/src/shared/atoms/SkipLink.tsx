import type { ReactNode } from 'react';

/** Atom: hidden above the page until focused; the first stop for keyboard users. */
export function SkipLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="absolute -top-15 left-4 z-100 bg-ink px-4 py-2 text-paper no-underline focus:top-4"
    >
      {children}
    </a>
  );
}
