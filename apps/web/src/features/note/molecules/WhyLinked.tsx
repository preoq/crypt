import type { LinkedItem } from '@crypt/contract';
import * as Popover from '@radix-ui/react-popover';
import Link from 'next/link';
import { useRef, useState, type ReactNode } from 'react';
import { Button, buttonClass } from '../../../shared/atoms/Button';
import { Icon } from '../../../shared/atoms/Icon';

interface WhyLinkedProps {
  why: NonNullable<LinkedItem['why']>;
  /** This note's title and its crypt's, for "Timshel ↔ Free will" and "East of Eden · Paradise Lost". */
  noteTitle: string;
  cryptTitle: string;
  /** The row's classes: the popover hangs from the whole row, as in the prototype. */
  className: string;
  /** Runs once the popover has closed, so focus doesn't fall back to a trigger that is about to go. */
  onDismiss: () => void;
  children: ReactNode;
}

/** Molecule: a Linked row with its "Why is this linked?" button and popover (the reason, the graph, Dismiss link). */
export function WhyLinked({ why, noteTitle, cryptTitle, className, onDismiss, children }: WhyLinkedProps) {
  const [open, setOpen] = useState(false);
  const dismissing = useRef(false);
  const openInGraph = useRef<HTMLAnchorElement>(null);
  return (
    <Popover.Root modal open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <li className={className}>
          {children}{' '}
          <Popover.Trigger
            aria-label="Why is this linked?"
            className="inline-grid size-6 place-items-center align-middle transition-colors duration-150 hover:bg-selection"
          >
            <Icon name="link" size={14} />
          </Popover.Trigger>
        </li>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          aria-label="Why linked"
          side="bottom"
          align="start"
          sideOffset={8}
          // Radix skips links when it picks the first focus, which would put Enter on Dismiss link.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            openInGraph.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            if (!dismissing.current) return;
            event.preventDefault();
            onDismiss();
          }}
          className="w-90 border-[1.5px] border-ink bg-surface p-4 text-small leading-loose shadow-hard"
        >
          <span className="text-label text-ink-quiet uppercase">Why linked</span>
          <p className="mt-1.5 mb-1 text-small">
            <span className="font-display text-title-s">{noteTitle}</span> <span className="text-ink-quiet">↔</span>{' '}
            <span className="font-display text-title-s">{why.note}</span>
          </p>
          <p className="mb-2 text-label text-ink-quiet uppercase">
            {cryptTitle} · {why.crypt}
          </p>
          <p className="mb-3 text-small">{why.reason}</p>
          <div className="flex gap-2">
            <Link ref={openInGraph} href="/graph" className={buttonClass('outline', 'sm')}>
              Open in graph →
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                dismissing.current = true;
                setOpen(false);
              }}
            >
              Dismiss link
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
