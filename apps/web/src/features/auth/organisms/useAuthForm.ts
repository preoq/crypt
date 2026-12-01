import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authClient } from '../authClient';

export type AuthMode = 'sign-in' | 'sign-up';

export function useAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');
    const result =
      mode === 'sign-up'
        ? await authClient.signUp.email({ email, password, name: String(form.get('name') ?? '') })
        : await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? 'Could not sign in. Check your details and try again.');
      return;
    }
    router.replace('/');
  }

  function toggleMode() {
    setError(null);
    setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
  }

  return { mode, error, busy, submit, toggleMode };
}
