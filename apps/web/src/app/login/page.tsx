'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authClient } from '../../api/auth-client';

type Mode = 'sign-in' | 'sign-up';

const label = 'text-xs tracking-[0.12em] uppercase text-ink-quiet';
const input = 'w-full border-[1.5px] border-ink bg-surface px-3 py-2';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('sign-in');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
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

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-8">
      <h1 className="font-display text-4xl">{mode === 'sign-in' ? 'Sign in' : 'Create an account'}</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {mode === 'sign-up' && (
          <label className="flex flex-col gap-1">
            <span className={label}>Name</span>
            <input name="name" type="text" required autoComplete="name" className={input} />
          </label>
        )}
        <label className="flex flex-col gap-1">
          <span className={label}>Email</span>
          <input name="email" type="email" required autoComplete="email" className={input} />
        </label>
        <label className="flex flex-col gap-1">
          <span className={label}>Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            className={input}
          />
        </label>
        {error && (
          <p role="alert" className="text-accent">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="border-[1.5px] border-ink bg-ink px-3 py-2 text-xs tracking-[0.12em] text-paper uppercase disabled:opacity-60"
        >
          {mode === 'sign-in' ? 'Sign in' : 'Sign up'}
        </button>
      </form>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
        }}
        className="self-start text-xs tracking-[0.12em] text-ink-quiet uppercase underline"
      >
        {mode === 'sign-in' ? 'Create an account' : 'I already have an account'}
      </button>
    </main>
  );
}
