import type { CryptDetail, RecentNote } from '@crypt/contract';
import Link from 'next/link';
import { textLink } from '../../../shared/textLink';

const hint = 'mt-6 text-left text-small leading-normal text-ink-quiet';

/** Organism: the latest notes, or a hint when there are none yet. */
export function RecentNotes({ crypt, notes }: { crypt: CryptDetail; notes: RecentNote[] }) {
  if (crypt.noteCount === 0) {
    return <p className={hint}>Ask about anything you meet in the book. Answers are saved here as notes.</p>;
  }
  if (notes.length === 0) {
    return <p className={hint}>Ask about anything you meet in {crypt.title}. Answers are saved here as notes.</p>;
  }
  return (
    <div className="mt-6 text-left">
      <span className="text-label text-ink-quiet uppercase">Recent</span>
      <ol className="mt-2">
        {notes.map((note) => (
          <li key={note.noteId} className="text-small leading-[1.75] text-ink-quiet">
            <Link
              href={`/crypts/${crypt.id}/notes/${note.noteId}`}
              className={`text-ink ${textLink}`}
            >
              {note.title}
            </Link>{' '}
            — {note.gloss}
          </li>
        ))}
      </ol>
    </div>
  );
}
