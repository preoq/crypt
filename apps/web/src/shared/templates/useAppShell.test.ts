import { describe, expect, it } from 'vitest';
import { initialShell, shellReducer } from './useAppShell';

describe('shellReducer', () => {
  it('starts unfolded with no dialog open', () => {
    expect(initialShell).toEqual({ folded: false, newCryptOpen: false });
  });

  it('folds and unfolds the sidebar', () => {
    const folded = shellReducer(initialShell, 'fold');
    expect(folded.folded).toBe(true);
    expect(shellReducer(folded, 'unfold').folded).toBe(false);
  });

  it('opens and closes the new-crypt dialog without touching the fold', () => {
    const open = shellReducer(shellReducer(initialShell, 'fold'), 'openNewCrypt');
    expect(open).toEqual({ folded: true, newCryptOpen: true });
    expect(shellReducer(open, 'closeNewCrypt')).toEqual({ folded: true, newCryptOpen: false });
  });
});
