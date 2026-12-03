import type { Note, UpdateNoteBody } from '@crypt/contract';
import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';

/** The toolbar's marks: B, I, [[ ]] and “ ”. */
export type Format = 'bold' | 'italic' | 'link' | 'quote';

const MARKS: Record<Format, readonly [string, string]> = {
  bold: ['**', '**'],
  italic: ['*', '*'],
  link: ['[[', ']]'],
  quote: ['“', '”'],
};

/** The editor's text and its selection (a caret when start equals end). */
export interface TextSelection {
  text: string;
  start: number;
  end: number;
}

/** Wraps the selection in a format's marks (or puts the marks around the caret) and keeps the same words selected. */
export function wrapSelection({ text, start, end }: TextSelection, format: Format): TextSelection {
  const [open, close] = MARKS[format];
  return {
    text: text.slice(0, start) + open + text.slice(start, end) + close + text.slice(end),
    start: start + open.length,
    end: end + open.length,
  };
}

/** What the editor opens with: the title as a heading, a blank line, then the body. */
export const editorText = (note: Pick<Note, 'title' | 'body'>) => `# ${note.title}\n\n${note.body}`;

/** The edited title and body. A first line "# Title" is the title; without one (or with an empty one) the title stays. */
export function parseEditorText(text: string, title: string): UpdateNoteBody {
  const heading = /^#[ \t]*(.*)(?:\n|$)/.exec(text);
  if (!heading) return { title, body: text.trim() };
  return { title: heading[1]?.trim() || title, body: text.slice(heading[0].length).trim() };
}

/** The markdown editor (S6 edit): the toolbar wraps the selection; Esc cancels the edit. */
export function useNoteEditor(value: string, onChange: (text: string) => void, onCancel: () => void) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const selectAfterChange = useRef<[number, number] | null>(null);

  // A controlled textarea loses its selection when its value changes; put it back once React has rendered.
  useLayoutEffect(() => {
    const selection = selectAfterChange.current;
    if (!selection || !textarea.current) return;
    selectAfterChange.current = null;
    textarea.current.focus();
    textarea.current.setSelectionRange(...selection);
  }, [value]);

  function format(kind: Format) {
    const field = textarea.current;
    if (!field) return;
    const next = wrapSelection({ text: value, start: field.selectionStart, end: field.selectionEnd }, kind);
    selectAfterChange.current = [next.start, next.end];
    onChange(next.text);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onCancel();
  }

  return { textarea, format, onKeyDown };
}
