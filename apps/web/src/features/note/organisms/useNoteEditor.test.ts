import { describe, expect, it } from 'vitest';
import { editorText, parseEditorText, wrapSelection } from './useNoteEditor';

describe('wrapSelection (the toolbar)', () => {
  const text = 'read it as thou mayest here';
  const selected = { text, start: 11, end: 22 }; // "thou mayest"

  it('wraps the selection in each mark and keeps the same words selected', () => {
    expect(wrapSelection(selected, 'bold')).toEqual({ text: 'read it as **thou mayest** here', start: 13, end: 24 });
    expect(wrapSelection(selected, 'italic')).toEqual({ text: 'read it as *thou mayest* here', start: 12, end: 23 });
    expect(wrapSelection(selected, 'link')).toEqual({ text: 'read it as [[thou mayest]] here', start: 13, end: 24 });
    expect(wrapSelection(selected, 'quote')).toEqual({ text: 'read it as “thou mayest” here', start: 12, end: 23 });
  });

  it('puts the marks around the caret when nothing is selected, with the caret between them', () => {
    expect(wrapSelection({ text: 'See ', start: 4, end: 4 }, 'link')).toEqual({ text: 'See [[]]', start: 6, end: 6 });
  });

  it('wraps a selection at the very start or end', () => {
    expect(wrapSelection({ text: 'Lee', start: 0, end: 3 }, 'bold').text).toBe('**Lee**');
  });
});

describe('the editor’s text', () => {
  const note = { title: 'Timshel', body: 'Hebrew, from *Genesis*.\n\nA choice.' };

  it('opens as "# title", a blank line, then the body, and reads back the same', () => {
    expect(editorText(note)).toBe('# Timshel\n\nHebrew, from *Genesis*.\n\nA choice.');
    expect(parseEditorText(editorText(note), 'Timshel')).toEqual(note);
  });

  it('takes a renamed heading as the new title', () => {
    expect(parseEditorText('# Thou mayest\n\nA choice.', 'Timshel')).toEqual({ title: 'Thou mayest', body: 'A choice.' });
  });

  it('keeps the old title when the heading is gone or empty', () => {
    expect(parseEditorText('A choice.', 'Timshel')).toEqual({ title: 'Timshel', body: 'A choice.' });
    expect(parseEditorText('#   \n\nA choice.', 'Timshel')).toEqual({ title: 'Timshel', body: 'A choice.' });
  });
});
