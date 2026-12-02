import type { Crypt } from '@crypt/contract';
import { describe, expect, it } from 'vitest';
import { cryptTotals } from './useHomePage';

const crypt = (id: string, noteCount: number): Crypt => ({
  id,
  title: id,
  author: null,
  year: null,
  kind: 'book',
  cover: 'rust',
  noteCount,
  done: false,
});

describe('cryptTotals', () => {
  it('sums the notes across every crypt', () => {
    expect(cryptTotals([crypt('a', 9), crypt('b', 14), crypt('c', 0)])).toBe('3 crypts · 23 notes');
  });

  it('uses the singular for one crypt and one note', () => {
    expect(cryptTotals([crypt('a', 1)])).toBe('1 crypt · 1 note');
  });

  it('reads zero for no crypts', () => {
    expect(cryptTotals([])).toBe('0 crypts · 0 notes');
  });
});
