import type { ReactNode } from 'react';

/** Template: left-aligned page for signed-in screens. */
export function AccountTemplate({ children }: { children: ReactNode }) {
  return <main className="flex min-h-screen flex-col items-start gap-6 p-8">{children}</main>;
}
