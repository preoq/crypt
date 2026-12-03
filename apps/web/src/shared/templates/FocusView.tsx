'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '../atoms/Icon';
import { iconButton } from '../atoms/IconButton';
import { useFocusView } from './useFocusView';

interface FocusViewProps {
  /** Where the back chevron and Esc go. */
  back: string;
  title: string;
  /** The caps label after the title ("Graph"). */
  label: string;
  /** Top-right actions. */
  right?: ReactNode;
  /** What Esc does when nothing else takes it; by default it goes back. */
  onEscape?: () => void;
  /** Marks the body aria-busy while it loads. */
  busy?: boolean;
  children: ReactNode;
}

/** Template: a full-screen view with no sidebar. A top bar (back, title, label, actions) over the body; Esc goes back (or does `onEscape`). */
export function FocusView({ back, title, label, right, onEscape, busy = false, children }: FocusViewProps) {
  useFocusView(back, onEscape);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-19 flex-none items-center gap-4 border-b-[1.5px] border-ink pr-8 pl-6">
        <Link href={back} aria-label="Back (Esc)" className={iconButton}>
          <Icon name="chevronLeft" size={18} />
        </Link>
        <span className="font-display text-title-m leading-none">{title}</span>
        <span className="text-label text-ink-quiet uppercase">{label}</span>
        <div className="ml-auto flex items-center gap-2">{right}</div>
      </header>
      <main id="main" aria-busy={busy || undefined} className="relative flex-1">
        {children}
      </main>
    </div>
  );
}
