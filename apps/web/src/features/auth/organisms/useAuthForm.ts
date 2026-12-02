import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { z } from 'zod';
import { authClient } from '../../../shared/authClient';

export type AuthMode = 'sign-in' | 'sign-up';

/** Better Auth's provider ids; both are enabled on the API when their client ID and secret are set. */
const socialProvider = z.enum(['google', 'twitter']);
export type SocialProvider = z.infer<typeof socialProvider>;

const email = z.email('Enter a full email address, like name@domain.com.');
const credentials = {
  // Log-in skips the length rule: it can only lock out accounts made before the rule existed.
  'sign-in': z.object({ email, password: z.string() }),
  'sign-up': z.object({ email, password: z.string().min(12, 'Use at least 12 characters.') }),
};
type Credentials = z.infer<(typeof credentials)['sign-in']>;
type FieldErrors = Partial<Record<keyof Credentials, string>>;

/** Client-side check before any request: either the credentials or one message per invalid field. */
export function validateCredentials(
  mode: AuthMode,
  values: Record<keyof Credentials, unknown>,
): { data: Credentials } | { fieldErrors: FieldErrors } {
  const parsed = credentials[mode].safeParse(values);
  if (parsed.success) return { data: parsed.data };
  const { fieldErrors } = z.flattenError(parsed.error);
  return { fieldErrors: { email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] } };
}

const FALLBACK = 'Could not sign in. Check your details and try again.';

/** Settles a Better Auth call to null on success or an error message. Its client throws when the API is unreachable. */
export async function failureOf(request: Promise<{ error: { message?: string } | null }>): Promise<string | null> {
  try {
    const { error } = await request;
    return error ? (error.message ?? FALLBACK) : null;
  } catch {
    return FALLBACK;
  }
}

const ARROW_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

/** Returning readers go home; new accounts (email sign-up, or a first social sign-in) start onboarding. */
const AFTER_SIGN_IN = '/';
const AFTER_SIGN_UP = '/onboarding';

export function useAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [oauthFailed, setOauthFailed] = useState<SocialProvider | null>(null);
  const [busy, setBusy] = useState(false);

  // Better Auth sends a failed social sign-in back to errorCallbackURL with ?error=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const provider = socialProvider.safeParse(params.get('provider'));
    if (params.has('error') && provider.success) setOauthFailed(provider.data);
    if (params.size > 0) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const checked = validateCredentials(mode, { email: form.get('email'), password: form.get('password') });
    if ('fieldErrors' in checked) {
      setFieldErrors(checked.fieldErrors);
      const firstInvalid = formElement.elements.namedItem(checked.fieldErrors.email ? 'email' : 'password');
      if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
      return;
    }
    setFieldErrors({});
    setBusy(true);
    const failure = await failureOf(
      mode === 'sign-up'
        ? // S1 has no name field; onboarding (S2) asks for it.
          authClient.signUp.email({ ...checked.data, name: '' })
        : authClient.signIn.email(checked.data),
    );
    setBusy(false);
    if (failure) {
      setError(failure);
      return;
    }
    router.replace(mode === 'sign-up' ? AFTER_SIGN_UP : AFTER_SIGN_IN);
  }

  async function continueWith(provider: SocialProvider) {
    setOauthFailed(null);
    const origin = window.location.origin;
    // On success the client follows the provider redirect itself.
    const failure = await failureOf(
      authClient.signIn.social({
        provider,
        callbackURL: `${origin}${AFTER_SIGN_IN}`,
        newUserCallbackURL: `${origin}${AFTER_SIGN_UP}`,
        errorCallbackURL: `${origin}/login?provider=${provider}`,
      }),
    );
    if (failure) setOauthFailed(provider);
  }

  function switchMode(next: AuthMode) {
    setMode(next);
    setFieldErrors({});
    setError(null);
    setOauthFailed(null);
  }

  /** Arrow keys move between the two radios of the mode switch and select the one they land on. */
  function onModeKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!ARROW_KEYS.includes(event.key)) return;
    event.preventDefault();
    const other = event.currentTarget.nextElementSibling ?? event.currentTarget.previousElementSibling;
    if (other instanceof HTMLElement) other.focus();
    switchMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
  }

  return { mode, fieldErrors, error, oauthFailed, busy, submit, continueWith, switchMode, onModeKeyDown };
}
