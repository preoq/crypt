import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useSaveAnnotation } from '../note.api';

/** How long typing pauses before the annotation saves. */
export const AUTOSAVE_MS = 500;

/** Saves the latest text once typing pauses for `delay` ms; `flush` saves pending text at once (on blur, on leaving). */
export function createAutosave(save: (text: string) => void, delay = AUTOSAVE_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: string | undefined;
  function flush() {
    clearTimeout(timer);
    if (pending === undefined) return;
    const text = pending;
    pending = undefined;
    save(text);
  }
  return {
    change(text: string) {
      pending = text;
      clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
  };
}

/**
 * The "My note" box (S6): the private annotation, edited in place and saved as the reader types. Its text goes only
 * to the annotation mutation: never into a key, a URL or a log.
 */
export function useMyNote(cryptId: string, noteId: string, saved: string) {
  const { mutate } = useSaveAnnotation(cryptId, noteId);
  const save = useRef(mutate);
  useEffect(() => {
    save.current = mutate;
  });
  const [autosave] = useState(() => createAutosave((text) => save.current(text)));
  // Typing then leaving the page still saves.
  useEffect(() => autosave.flush, [autosave]);

  const [annotating, setAnnotating] = useState(false);
  const [draft, setDraft] = useState(saved);

  // Esc in the box returns focus to it, so a second Esc leaves the page.
  const box = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (annotating || !refocus.current) return;
    refocus.current = false;
    box.current?.focus();
  }, [annotating]);

  return {
    annotating,
    draft,
    box,
    start: () => setAnnotating(true),
    change(text: string) {
      setDraft(text);
      autosave.change(text);
    },
    stop() {
      autosave.flush();
      setAnnotating(false);
    },
    onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      refocus.current = true;
      event.currentTarget.blur();
    },
  };
}
