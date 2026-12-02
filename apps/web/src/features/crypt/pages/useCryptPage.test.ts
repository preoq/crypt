import type { CryptDetail } from '@crypt/contract';
import { describe, expect, it } from 'vitest';
import { cryptView, renamedTitle } from './useCryptPage';

const eden: CryptDetail = {
  id: 'eoe',
  title: 'East of Eden',
  author: 'John Steinbeck',
  year: 1952,
  kind: 'book',
  cover: 'rust',
  noteCount: 9,
  done: true,
  wordCount: 10,
  readingCount: 4,
};

describe('cryptView', () => {
  it('shows the skeleton until the crypt and its recent notes have loaded', () => {
    expect(cryptView(undefined, undefined, false)).toBe('skeleton');
    expect(cryptView(eden, undefined, false)).toBe('skeleton');
    expect(cryptView(undefined, [], false)).toBe('skeleton');
  });

  it('is missing when this user has no such crypt', () => {
    expect(cryptView(null, [], false)).toBe('missing');
    expect(cryptView(null, undefined, false)).toBe('missing');
  });

  it('is idle, or rename while renaming', () => {
    expect(cryptView(eden, [], false)).toBe('idle');
    expect(cryptView(eden, [], true)).toBe('rename');
  });
});

describe('renamedTitle', () => {
  it('saves a new, trimmed title', () => {
    expect(renamedTitle('  East of Eden, again ', 'East of Eden')).toBe('East of Eden, again');
  });

  it('just closes for a blank or unchanged title', () => {
    expect(renamedTitle('   ', 'East of Eden')).toBeNull();
    expect(renamedTitle('East of Eden ', 'East of Eden')).toBeNull();
  });
});
