import type { Metadata } from 'next';
import { IBM_Plex_Mono, Instrument_Serif } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = { title: 'Crypt' };

// Glyphs outside the latin subset (←, ✓) must fall back to system fonts, as in the prototype, not to next/font's
// metric-adjusted Arial. Turbopack only drops that face when an explicit `fallback` is given.
const serif = Instrument_Serif({
  weight: '400',
  subsets: ['latin'],
  adjustFontFallback: false,
  fallback: ['Times New Roman'],
  variable: '--font-instrument-serif',
});
const mono = IBM_Plex_Mono({
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  adjustFontFallback: false,
  fallback: ['ui-monospace'],
  variable: '--font-plex-mono',
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
