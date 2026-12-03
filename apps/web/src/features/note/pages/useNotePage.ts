import type { Note, UpdateNoteBody } from '@crypt/contract';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCrypts } from '../../../shared/crypts.api';
import { useSignedInUser } from '../../../shared/me.api';
import { useNote, useSaveNote } from '../note.api';
import { editorText, parseEditorText } from '../organisms/useNoteEditor';

export type NoteMode = 'view' | 'edit';

/**
 * What Esc does on the page once nothing else takes it (an open tooltip or popover closes first): while editing it
 * cancels the edit, so a stray Esc never loses one; otherwise it leaves the page.
 */
export const escapeStep = (mode: NoteMode) => (mode === 'edit' ? 'cancel' : 'leave');

/** What Done saves: nothing when the draft is still the editor's opening text, else the edited title and body. */
export const editToSave = (draft: string, note: Pick<Note, 'title' | 'body'>): UpdateNoteBody | null =>
  draft === editorText(note) ? null : parseEditorText(draft, note.title);

/** The note page (S6): the note, view or edit, and Esc. The annotation and links look after themselves. */
export function useNotePage(cryptId: string, noteId: string) {
  const router = useRouter();
  const { failed } = useSignedInUser();
  const { data: crypts } = useCrypts();
  const { data: note } = useNote(cryptId, noteId);
  const save = useSaveNote(cryptId, noteId);
  const back = `/crypts/${cryptId}`;

  // The edit belongs to one note: following a Linked note mid-edit opens that note in view.
  const [editing, setEditing] = useState<{ noteId: string; draft: string } | null>(null);
  const draft = editing?.noteId === noteId ? editing.draft : null;
  const mode: NoteMode = draft === null ? 'view' : 'edit';

  // Done and Cancel give focus back to Edit.
  const editButton = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (mode !== 'view' || !refocus.current) return;
    refocus.current = false;
    editButton.current?.focus();
  }, [mode]);

  function finish() {
    refocus.current = true;
    setEditing(null);
  }

  return {
    failed,
    note,
    cryptTitle: crypts?.find((crypt) => crypt.id === cryptId)?.title ?? '',
    back,
    draft,
    editButton,
    saving: save.isPending,
    edit: () => note && setEditing({ noteId, draft: editorText(note) }),
    change: (text: string) => setEditing({ noteId, draft: text }),
    cancel: finish,
    done() {
      if (!note || draft === null) return;
      const body = editToSave(draft, note);
      if (body) save.mutate(body, { onSuccess: finish });
      else finish();
    },
    onEscape: () => (escapeStep(mode) === 'cancel' ? finish() : router.push(back)),
  };
}
