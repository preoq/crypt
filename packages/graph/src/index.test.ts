import { expect, it } from 'vitest';
import { toListView } from './index';

it('lists node labels alphabetically', () => {
  expect(toListView([{ id: '2', label: 'b' }, { id: '1', label: 'a' }])).toEqual(['a', 'b']);
});
