'use client';

import type { Source } from '@crypt/contract';
import { notFound, useParams } from 'next/navigation';
import { Button } from '../../../shared/atoms/Button';
import { FocusView } from '../../../shared/templates/FocusView';
import { NoteHeading } from '../atoms/NoteHeading';
import { NoteMarkdown } from '../molecules/NoteMarkdown';
import { LinkedNotes } from '../organisms/LinkedNotes';
import { MyNote } from '../organisms/MyNote';
import { NoteEditor } from '../organisms/NoteEditor';
import { useNotePage } from './useNotePage';

/** "Genesis 4:7", several joined with "; ". */
const sourceLine = (sources: Source[]) => sources.map((source) => `${source.title} ${source.span}`).join('; ');

/** S6: one AI note. View it, edit it, annotate it privately, and see what it links to. */
export function NotePage() {
  const { cryptId, noteId } = useParams<{ cryptId: string; noteId: string }>();
  const page = useNotePage(cryptId, noteId);
  const { note, draft } = page;
  if (note === null) notFound();
  if (page.failed) return <p>Could not load your account.</p>;

  return (
    <FocusView
      back={page.back}
      title={page.cryptTitle}
      label={note ? `Note ${String(note.number).padStart(2, '0')}` : ''}
      busy={!note}
      onEscape={page.onEscape}
      right={
        note &&
        (draft === null ? (
          <Button ref={page.editButton} size="sm" onClick={page.edit}>
            Edit
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={page.cancel}>
              Cancel
            </Button>
            <Button variant="solid" size="sm" aria-busy={page.saving || undefined} onClick={page.done}>
              Done
            </Button>
          </>
        ))
      }
    >
      {note && (
        <article className="mx-auto w-140 pt-16 pb-20">
          <h1 className="font-display text-title-xl">{note.title}</h1>
          <p className="mt-3 mb-6 text-label text-ink-quiet uppercase">{note.type}</p>
          {draft === null ? (
            <NoteMarkdown body={note.body} />
          ) : (
            <NoteEditor value={draft} onChange={page.change} onCancel={page.cancel} />
          )}
          {draft === null && note.annotation && (
            <MyNote key={note.id} cryptId={cryptId} noteId={note.id} saved={note.annotation.body} />
          )}
          <LinkedNotes
            cryptId={cryptId}
            noteId={note.id}
            noteTitle={note.title}
            cryptTitle={page.cryptTitle}
            items={note.linked}
          />
          <NoteHeading>Source</NoteHeading>
          <p className="my-[1em] text-small text-ink-quiet">{sourceLine(note.sources)}</p>
        </article>
      )}
    </FocusView>
  );
}
