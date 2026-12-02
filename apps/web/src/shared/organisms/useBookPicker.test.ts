import type { Book } from '@crypt/contract';
import { describe, expect, it } from 'vitest';
import { moveActive, pickerOptions, pickerView } from './useBookPicker';

const eden: Book = { title: 'East of Eden', author: 'John Steinbeck', year: 1952, cover: 'rust' };

describe('pickerView', () => {
  it('walks empty, searching, results, no-matches and selected', () => {
    expect(pickerView('', false, true, undefined)).toBe('empty');
    expect(pickerView('east', false, true, undefined)).toBe('searching');
    expect(pickerView('east', false, true, [eden])).toBe('results');
    expect(pickerView('salinas', false, true, [])).toBe('no-matches');
    expect(pickerView('East of Eden', true, false, undefined)).toBe('selected');
  });

  it('hides the list once closed with Esc', () => {
    expect(pickerView('east', false, false, [eden])).toBe('closed');
  });
});

describe('pickerOptions', () => {
  it('lists the matches, then the typed title', () => {
    expect(pickerOptions('east', [eden])).toEqual([
      { kind: 'book', book: eden },
      { kind: 'title', title: 'east' },
    ]);
  });

  it('offers only the typed title when nothing matches', () => {
    expect(pickerOptions('the salinas book', [])).toEqual([{ kind: 'title', title: 'the salinas book' }]);
  });

  it('offers nothing while searching or empty', () => {
    expect(pickerOptions('east', undefined)).toEqual([]);
    expect(pickerOptions('', [eden])).toEqual([]);
  });
});

describe('moveActive', () => {
  it('wraps at both ends', () => {
    expect(moveActive(0, 1, 3)).toBe(1);
    expect(moveActive(2, 1, 3)).toBe(0);
    expect(moveActive(0, -1, 3)).toBe(2);
  });
});
