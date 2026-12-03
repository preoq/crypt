import { Icon } from '../../../shared/atoms/Icon';
import { PrivateLock } from '../molecules/PrivateLock';
import { useMyNote } from './useMyNote';

const box = 'my-6 flex items-start gap-2 border border-dashed px-4 py-3 text-small leading-normal';

interface MyNoteProps {
  cryptId: string;
  noteId: string;
  /** The saved annotation's text. */
  saved: string;
}

/** Organism: the dashed "My note" box. Clicking it (or Enter or Space) edits it in place; leaving it saves. */
export function MyNote({ cryptId, noteId, saved }: MyNoteProps) {
  const myNote = useMyNote(cryptId, noteId, saved);

  if (myNote.annotating) {
    return (
      <>
        <div className={`${box} border-ink`}>
          <span aria-hidden="true" className="mt-0.75 flex-none">
            <Icon name="lock" size={14} />
          </span>
          <label htmlFor="my-note" className="sr-only">
            My note (private)
          </label>
          <textarea
            id="my-note"
            autoFocus
            value={myNote.draft}
            onFocus={(event) => event.currentTarget.setSelectionRange(myNote.draft.length, myNote.draft.length)}
            onChange={(event) => myNote.change(event.target.value)}
            onBlur={myNote.stop}
            onKeyDown={myNote.onKeyDown}
            className="min-h-15 flex-1 resize-none bg-transparent p-0.5 outline-none field-sizing-content"
          />
        </div>
        <p className="-mt-4 mb-3 text-[12px] leading-normal text-ink-quiet">
          <Icon name="lock" size={12} /> Private · never read by AI · saved as you type
        </p>
      </>
    );
  }

  return (
    // The button inside takes Enter and Space; a click anywhere in the box (the lock too) opens it as well.
    <div className={`${box} border-ink-quiet`} onClick={myNote.start}>
      <PrivateLock />
      <button
        ref={myNote.box}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          myNote.start();
        }}
        className="flex-1 text-left whitespace-pre-wrap"
      >
        <strong className="font-medium">My note:</strong> {myNote.draft}
      </button>
    </div>
  );
}
