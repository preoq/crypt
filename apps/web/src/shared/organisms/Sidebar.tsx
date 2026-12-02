import type { Crypt } from '@crypt/contract';
import Link from 'next/link';
import type { Ref } from 'react';
import { Icon } from '../atoms/Icon';
import { IconButton } from '../atoms/IconButton';
import { Kbd } from '../atoms/Kbd';
import { plural } from '../plural';
import { AccountMenu } from './AccountMenu';

interface SidebarProps {
  crypts: Crypt[];
  /** The crypt whose page is open; its row is marked aria-current. */
  activeCryptId?: string;
  user: { name: string; email: string };
  onNewCrypt: () => void;
  onFold: () => void;
  foldRef: Ref<HTMLButtonElement>;
}

/** Organism: wordmark and actions, notes search, the crypt list, and the account row. */
export function Sidebar({ crypts, activeCryptId, user, onNewCrypt, onFold, foldRef }: SidebarProps) {
  // A new account has no name until onboarding saves one.
  const name = user.name || user.email;
  return (
    <nav aria-label="Crypts" className="sticky top-0 z-10 flex h-screen w-68 flex-none flex-col border-r-[1.5px] border-ink bg-paper p-4">
      <div className="flex items-center gap-2 px-1 pb-4">
        <Link href="/" className="mr-auto font-display text-title-m leading-none no-underline">
          Crypt
        </Link>
        <IconButton label="Command menu (⌘K)" title="Command menu ⌘K">
          <Icon name="command" size={18} />
        </IconButton>
        <IconButton label="New crypt (N)" title="New crypt N" onClick={onNewCrypt}>
          <Icon name="plus" size={18} />
        </IconButton>
        <IconButton ref={foldRef} label="Fold sidebar" aria-expanded onClick={onFold}>
          <Icon name="sidebar" size={18} />
        </IconButton>
      </div>

      <button
        type="button"
        aria-label="Search notes (⌘O)"
        className="flex h-10 w-full items-center gap-2 border-[1.5px] border-ink bg-surface px-3 text-left text-ink-quiet"
      >
        <Icon name="search" size={16} />
        <span>Search notes</span>
        <Kbd>⌘O</Kbd>
      </button>

      <ul className="-mx-2 mt-6 flex-1 overflow-auto">
        {crypts.map((crypt) => (
          <li key={crypt.id}>
            <Link
              href={`/crypts/${crypt.id}`}
              aria-current={crypt.id === activeCryptId ? 'page' : undefined}
              className="group flex h-10 items-center justify-between px-3 no-underline transition-colors duration-150 hover:bg-selection aria-[current=page]:bg-ink aria-[current=page]:text-paper"
            >
              <span>{crypt.title}</span>
              <span aria-hidden="true" className="text-xs leading-normal text-ink-quiet group-aria-[current=page]:text-paper">
                {crypt.noteCount}
              </span>
              <span className="sr-only">{plural(crypt.noteCount, 'note')}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="border-t border-dashed border-rule pt-4">
        <AccountMenu name={name} initial={name.charAt(0).toUpperCase()} />
      </div>
    </nav>
  );
}
