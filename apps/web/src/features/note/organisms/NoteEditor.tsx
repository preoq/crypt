import type { ReactNode } from 'react';
import { useNoteEditor, type Format } from './useNoteEditor';

const TOOLS: { format: Format; label: string; glyph: ReactNode }[] = [
  { format: 'bold', label: 'Bold', glyph: <b>B</b> },
  { format: 'italic', label: 'Italic', glyph: <i>I</i> },
  { format: 'link', label: 'Link a note', glyph: '[[ ]]' },
  { format: 'quote', label: 'Quote', glyph: '“ ”' },
];

interface NoteEditorProps {
  value: string;
  onChange: (text: string) => void;
  onCancel: () => void;
}

/** Organism: the markdown editor that replaces the body in edit mode, with its formatting toolbar. */
export function NoteEditor({ value, onChange, onCancel }: NoteEditorProps) {
  const { textarea, format, onKeyDown } = useNoteEditor(value, onChange, onCancel);
  return (
    <>
      <div role="toolbar" aria-label="Formatting" className="mb-2 flex gap-1">
        {TOOLS.map((tool) => (
          <button
            key={tool.format}
            type="button"
            aria-label={tool.label}
            // Keep the editor's focus and selection when the toolbar is clicked.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => format(tool.format)}
            className="inline-grid size-8 place-items-center border-[1.5px] border-ink text-[12px] leading-normal transition-colors duration-150 hover:bg-surface"
          >
            {tool.glyph}
          </button>
        ))}
      </div>
      <label htmlFor="note-body" className="sr-only">
        Note body (markdown)
      </label>
      <textarea
        id="note-body"
        ref={textarea}
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className="block min-h-55 w-full resize-none border-[1.5px] border-ink bg-surface p-4 text-body field-sizing-content"
      />
      <p className="mt-2 mb-3 text-[12px] leading-normal text-ink-quiet">Markdown · your note below stays private</p>
    </>
  );
}
