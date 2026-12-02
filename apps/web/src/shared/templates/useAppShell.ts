import { useEffect, useRef, useState } from 'react';
import { useCrypts } from '../crypts.api';
import { useSignedInUser } from '../me.api';
import { useNewCryptDialog } from '../organisms/useNewCryptDialog';

/** The signed-in shell: sidebar fold (manual only, not persisted), the new-crypt dialog, and focus handed back where it belongs. */
export function useAppShell() {
  const signedIn = useSignedInUser();
  const { data: crypts = [] } = useCrypts();
  const [folded, setFolded] = useState(false);
  const foldRef = useRef<HTMLButtonElement>(null);
  const unfoldRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);

  // Folding removes the button that had focus; give focus to its counterpart instead of dropping it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    (folded ? unfoldRef : foldRef).current?.focus();
  }, [folded]);

  return {
    ...signedIn,
    crypts,
    folded,
    foldRef,
    unfoldRef,
    fold: () => setFolded(true),
    unfold: () => setFolded(false),
    newCrypt: useNewCryptDialog(),
  };
}
