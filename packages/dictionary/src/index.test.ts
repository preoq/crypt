import { expect, it } from 'vitest';
import { normalizeWord } from './index';

it('normalises case and whitespace', () => {
  expect(normalizeWord('  Eden ')).toBe('eden');
});
