import type { ReactNode } from 'react';

interface HomeTemplateProps {
  bar: ReactNode;
  footer?: ReactNode;
  /** While the crypt list loads. */
  busy?: boolean;
  children: ReactNode;
}

/** Template: Home, with no sidebar. Top bar, the mosaic filling the height, the footer at the bottom. */
export function HomeTemplate({ bar, footer, busy = false, children }: HomeTemplateProps) {
  return (
    <main id="main" aria-busy={busy || undefined} className="flex min-h-screen flex-col px-10 pt-6">
      {bar}
      {children}
      {footer}
    </main>
  );
}
