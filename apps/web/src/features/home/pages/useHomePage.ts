import type { Crypt } from '@crypt/contract';
import { useCrypts } from '../../../shared/crypts.api';
import { useSignedInUser } from '../../../shared/me.api';
import { plural } from '../../../shared/plural';
import { useNewCryptDialog } from '../../../shared/organisms/useNewCryptDialog';

/** "8 crypts · 69 notes" for Home's footer. */
export function cryptTotals(crypts: Crypt[]) {
  const notes = crypts.reduce((sum, crypt) => sum + crypt.noteCount, 0);
  return `${plural(crypts.length, 'crypt')} · ${plural(notes, 'note')}`;
}

/** Home: the signed-in user (signed-out visitors go to /login), the crypt list, and the new-crypt dialog (+ or N). */
export function useHomePage() {
  const { user, failed } = useSignedInUser();
  const crypts = useCrypts();
  return { user, failed, crypts: crypts.data, cryptsFailed: crypts.isError, newCrypt: useNewCryptDialog() };
}
