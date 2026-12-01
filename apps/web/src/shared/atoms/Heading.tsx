import type { ReactNode } from 'react';

export function Heading({ children }: { children: ReactNode }) {
  return <h1 className="font-display text-4xl">{children}</h1>;
}
