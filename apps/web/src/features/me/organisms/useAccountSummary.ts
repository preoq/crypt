import { useSignOut } from '../../../shared/authClient';
import { useSignedInUser } from '../../../shared/me.api';

/** Loads the signed-in user (signed-out visitors go to /login) and exposes sign-out. */
export function useAccountSummary() {
  return { ...useSignedInUser(), signOut: useSignOut() };
}
