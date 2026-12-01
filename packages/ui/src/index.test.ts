import { expect, it } from 'vitest';
import { cx } from './index';

it('skips falsy class names', () => {
  expect(cx('a', false, undefined, 'b')).toBe('a b');
});
