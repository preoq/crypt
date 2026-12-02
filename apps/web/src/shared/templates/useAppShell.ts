import { useEffect, useReducer, useRef } from 'react';
import { useCrypts } from '../crypts.api';
import { useSignedInUser } from '../me.api';
import { useShortcuts } from '../useShortcuts';

interface ShellState {
  /** Manual only, and not persisted: a reload unfolds. */
  folded: boolean;
  newCryptOpen: boolean;
}

type ShellAction = 'fold' | 'unfold' | 'openNewCrypt' | 'closeNewCrypt';

export const initialShell: ShellState = { folded: false, newCryptOpen: false };

export function shellReducer(state: ShellState, action: ShellAction): ShellState {
  switch (action) {
    case 'fold':
      return { ...state, folded: true };
    case 'unfold':
      return { ...state, folded: false };
    case 'openNewCrypt':
      return { ...state, newCryptOpen: true };
    case 'closeNewCrypt':
      return { ...state, newCryptOpen: false };
  }
}

/** The signed-in shell: sidebar fold, the new-crypt dialog (+ or N), and focus handed back where it belongs. */
export function useAppShell() {
  const signedIn = useSignedInUser();
  const { data: crypts = [] } = useCrypts();
  const [state, dispatch] = useReducer(shellReducer, initialShell);
  const foldRef = useRef<HTMLButtonElement>(null);
  const unfoldRef = useRef<HTMLButtonElement>(null);
  const openedFrom = useRef<HTMLElement | null>(null);
  const firstRender = useRef(true);

  // Folding removes the button that had focus; give focus to its counterpart instead of dropping it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    (state.folded ? unfoldRef : foldRef).current?.focus();
  }, [state.folded]);

  function openNewCrypt() {
    openedFrom.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dispatch('openNewCrypt');
  }

  useShortcuts({ n: openNewCrypt });

  return {
    ...signedIn,
    crypts,
    state,
    foldRef,
    unfoldRef,
    fold: () => dispatch('fold'),
    unfold: () => dispatch('unfold'),
    openNewCrypt,
    setNewCryptOpen: (open: boolean) => dispatch(open ? 'openNewCrypt' : 'closeNewCrypt'),
    returnFocus: () => openedFrom.current,
  };
}
