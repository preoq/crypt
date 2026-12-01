import type { ReactNode } from 'react';

/** Template: centred narrow column for auth screens. */
export function AuthTemplate({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-8">{children}</main>;
}
