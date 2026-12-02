import type { ReactNode } from 'react';

/** Template: the wordmark over a centred 400px column for auth screens. */
export function AuthTemplate({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen">
      <div className="mx-auto w-100 pt-30 text-center">
        <h1 className="font-display text-display">Crypt</h1>
        {children}
      </div>
    </main>
  );
}
