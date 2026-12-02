'use client';

import type { ReactNode } from 'react';
import { Icon } from '../atoms/Icon';
import { IconButton } from '../atoms/IconButton';
import { NewCryptDialog } from '../organisms/NewCryptDialog';
import { Sidebar } from '../organisms/Sidebar';
import { useAppShell } from './useAppShell';

interface AppShellProps {
  /** The crypt whose page this is, marked in the sidebar. */
  activeCryptId?: string;
  /** Top-right of the main area (the crypt menu). */
  corner?: ReactNode;
  /** A skip link, rendered first so it is the first Tab stop. */
  skipLink?: ReactNode;
  children: ReactNode;
}

/** Template: the signed-in app. Sidebar (or the fold tab) on the left, the page in main. */
export function AppShell({ activeCryptId, corner, skipLink, children }: AppShellProps) {
  const shell = useAppShell();
  if (shell.failed) return <p>Could not load your account.</p>;
  if (!shell.user) return null;

  return (
    <>
      {skipLink}
      <div className="flex min-h-screen">
        {shell.folded ? (
          <div className="fixed top-4 left-4 z-10 flex items-center gap-2">
            <span className="font-display text-title-m leading-none">Crypt</span>
            <IconButton ref={shell.unfoldRef} label="Unfold sidebar" aria-expanded={false} onClick={shell.unfold}>
              <Icon name="sidebar" size={18} />
            </IconButton>
          </div>
        ) : (
          <Sidebar
            crypts={shell.crypts}
            activeCryptId={activeCryptId}
            user={shell.user}
            onNewCrypt={shell.newCrypt.openDialog}
            onFold={shell.fold}
            foldRef={shell.foldRef}
          />
        )}
        <main id="main" className="relative min-w-0 flex-1">
          {corner && <div className="absolute top-6 right-8">{corner}</div>}
          {children}
        </main>
      </div>
      <NewCryptDialog
        open={shell.newCrypt.open}
        onOpenChange={shell.newCrypt.setOpen}
        returnFocusTo={shell.newCrypt.returnFocus}
      />
    </>
  );
}
