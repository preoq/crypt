import { describe, expect, it, vi } from 'vitest';
import { listenForShortcuts } from '../../../shared/useShortcuts';
import { editorText } from '../organisms/useNoteEditor';
import { editToSave, escapeStep, type NoteMode } from './useNotePage';

const note = { title: 'Timshel', body: 'Hebrew, from Genesis 4:7.' };

describe('Done and Cancel', () => {
  it('saves nothing when the draft is still the opening text', () => {
    expect(editToSave(editorText(note), note)).toBeNull();
  });

  it('saves the edited title and body', () => {
    expect(editToSave('# Timshel\n\nThou mayest.', note)).toEqual({ title: 'Timshel', body: 'Thou mayest.' });
  });
});

/** An Esc keydown on the page; `handled` is how Radix marks the Esc that closed a tooltip or popover. */
const esc = (handled = false) => {
  const event = Object.assign(new Event('keydown', { cancelable: true }), {
    key: 'Escape',
    code: 'Escape',
    metaKey: false,
    ctrlKey: false,
    altKey: false,
  });
  if (handled) event.preventDefault();
  return event;
};

describe('Esc order on the note page', () => {
  it('closes a tooltip or popover first, then cancels an edit, then leaves', () => {
    const page = new EventTarget();
    let mode: NoteMode = 'edit';
    const steps: string[] = [];
    listenForShortcuts(page, () => ({
      escape: () => {
        const step = escapeStep(mode);
        steps.push(step);
        if (step === 'cancel') mode = 'view';
      },
    }));

    page.dispatchEvent(esc(true)); // Radix closed the popover: the page does nothing
    page.dispatchEvent(esc());
    page.dispatchEvent(esc());
    expect(steps).toEqual(['cancel', 'leave']);
  });

  it('leaves at once from view', () => {
    expect(escapeStep('view')).toBe('leave');
  });

  it('never lets a handled Esc through to any page shortcut', () => {
    const page = new EventTarget();
    const escape = vi.fn();
    listenForShortcuts(page, () => ({ escape }));
    page.dispatchEvent(esc(true));
    expect(escape).not.toHaveBeenCalled();
  });
});
