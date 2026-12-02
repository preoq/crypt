import { describe, expect, it } from 'vitest';
import { tileSize } from './tileSize';

describe('tileSize', () => {
  it('is large from 12 notes', () => {
    expect(tileSize(12)).toBe('large');
    expect(tileSize(14)).toBe('large');
  });

  it('is medium from 9 to 11 notes', () => {
    expect(tileSize(9)).toBe('medium');
    expect(tileSize(11)).toBe('medium');
  });

  it('is small below 9 notes, including a new crypt with none', () => {
    expect(tileSize(8)).toBe('small');
    expect(tileSize(0)).toBe('small');
  });
});
