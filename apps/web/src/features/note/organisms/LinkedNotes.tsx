import type { LinkedItem } from '@crypt/contract';
import Link from 'next/link';
import { useRef } from 'react';
import { textLink } from '../../../shared/textLink';
import { NoteHeading } from '../atoms/NoteHeading';
import { WhyLinked } from '../molecules/WhyLinked';
import { useDismissLink } from '../note.api';

const row = "text-small leading-loose before:mr-2 before:content-['•']";

interface LinkedNotesProps {
  cryptId: string;
  noteId: string;
  noteTitle: string;
  cryptTitle: string;
  items: LinkedItem[];
}

/** Organism: the Linked list. Notes open their page; themes have none, so they are plain text. */
export function LinkedNotes({ cryptId, noteId, noteTitle, cryptTitle, items }: LinkedNotesProps) {
  const dismiss = useDismissLink(cryptId, noteId);
  const heading = useRef<HTMLHeadingElement>(null);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="linked">
      {/* Focus lands here when a dismissed link's row (and its button) goes. */}
      <NoteHeading id="linked" ref={heading} tabIndex={-1} className="outline-none">
        Linked
      </NoteHeading>
      <ul className="mt-3 mb-6">
        {items.map((item) => {
          const title =
            item.kind === 'note' ? (
              <Link href={`/crypts/${item.cryptId}/notes/${item.noteId}`} className={textLink}>
                {item.title}
              </Link>
            ) : (
              <span>{item.title}</span>
            );
          const label = (
            <>
              {title}
              {item.context && (
                <>
                  {' '}
                  <span className="text-ink-quiet">{item.context}</span>
                </>
              )}
            </>
          );
          return item.why ? (
            <WhyLinked
              key={item.linkId}
              why={item.why}
              noteTitle={noteTitle}
              cryptTitle={cryptTitle}
              className={row}
              onDismiss={() => {
                heading.current?.focus();
                dismiss.mutate(item.linkId);
              }}
            >
              {label}
            </WhyLinked>
          ) : (
            <li key={item.linkId} className={row}>
              {label}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
